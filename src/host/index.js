/**
 * dsh-file-extension — Host half.
 *
 * Registers the browser-facing HTTP routes that back the right Sidebar's file
 * context menu. Every route relies on the web server's own admission policy
 * (the `required` default, satisfied by the Connection plugin's
 * `webserver/authorize` listener), so a plugin route is exactly as protected as
 * an official one — without this half re-implementing authentication.
 *
 * This half owns everything that needs Node: recycle-bin deletion, rename,
 * save-as copies, reading a file for the browser-download fallback, and the
 * operating-system clipboard / cross-fence transfers. The browser half owns only
 * presentation.
 *
 * @module dsh-file-extension
 */

import { MAX_DOWNLOAD_BYTES, FAILURE_CODES } from './contract.js'
import { probeClipboard, readClipboard, writeClipboard } from './clipboard.js'
import { copyToPath, createPath, readForDownload, removePath, renamePath, statPath } from './fsops.js'
import { copyOut, pasteIn } from './transfer.js'
import { probeTrash } from './trash.js'
import { applyUpdate, checkForUpdate, isLoopbackRequest } from './update.js'

/** Route prefix. One plugin, one namespace, mirroring `/api/<plugin>/*`. */
const ROUTE_PREFIX = '/api/dsh-file-extension/'

/** Largest request body any route accepts; these payloads are tiny JSON objects. */
const MAX_BODY_BYTES = 64 * 1024

/**
 * Whether this request asks to bypass a cached answer.
 *
 * Uses the raw query string rather than a parsed URL object so a malformed
 * request degrades to "not forced" instead of throwing.
 *
 * @param {import('node:http').IncomingMessage} req - the request.
 * @returns {boolean} true when `?force=1` (or `true`) is present.
 */
function requestWantsForce(req) {
  try {
    const url = req?.url
    if (typeof url !== 'string') return false
    const query = url.includes('?') ? url.slice(url.indexOf('?') + 1) : ''
    for (const pair of query.split('&')) {
      const [key, value] = pair.split('=')
      if (key !== 'force') continue
      return value === undefined || value === '' || value === '1' || value === 'true'
    }
    return false
  } catch {
    return false
  }
}

/**
 * Services this plugin needs.
 *
 * Only `webServer` is required: request authentication is the web server's own
 * job (every route defaults to the `required` admission policy, which the
 * Connection plugin satisfies through its `webserver/authorize` listener), so
 * this half never authenticates anything itself.
 */
export const inject = ['webServer']

/** Plugin display name, read by the Loader. */
export const name = 'dsh-file-extension'

/**
 * Tunables the user may set in `cordis.patch.yml`.
 *
 * Declared as a plain standard-schema object (`~standard.validate`) rather than
 * a schemastery schema, so the Host half needs no runtime dependency on
 * `@deepseek-ai/schemastery` — which is not a dependency of this package and
 * would otherwise have to be installed just to boot.
 */
export const Config = {
  '~standard': {
    version: 1,
    vendor: 'dsh-file-extension',
    validate(value) {
      const input = value !== null && typeof value === 'object' ? value : {}
      const maxDownloadBytes = Number.isFinite(input.maxDownloadBytes)
        ? Number(input.maxDownloadBytes)
        : MAX_DOWNLOAD_BYTES
      const allowPermanentDeleteFallback = input.allowPermanentDeleteFallback !== false
      return { value: { maxDownloadBytes, allowPermanentDeleteFallback } }
    },
  },
}

/**
 * Resolve the workspace root of one Session.
 *
 * The tree only lists inside this root, so it is also the containment fence that
 * keeps the plugin from becoming a general-purpose filesystem API for the page.
 *
 * A request naming no Session, or naming one this host has never seen, resolves
 * to nothing. That is treated as a refusal by every caller rather than as "no
 * fence": failing open here would let an unauthenticated-shaped request reach
 * any path on the machine, which is exactly what the fence exists to prevent.
 *
 * @param {object} ctx - owning Cordis context.
 * @param {string | undefined} sessionId - Session named by the request.
 * @returns {{ root: string | undefined, found: boolean }} the root, and whether
 *   the Session was actually resolved.
 */
function workspaceRootOf(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId === '') {
    return { root: undefined, found: false }
  }
  try {
    const session = ctx.get('sessions')?.get(sessionId)
    const cwd = session?.header?.cwd
    if (typeof cwd === 'string' && cwd !== '') return { root: cwd, found: true }
    return { root: undefined, found: false }
  } catch {
    return { root: undefined, found: false }
  }
}

/**
 * Read the Session identity and fence for one request, refusing an unresolvable
 * Session with the plugin's own failure shape.
 *
 * @param {object} ctx - owning Cordis context.
 * @param {object} body - the parsed request body.
 * @returns {{ root: string } | { refusal: object }} the fence, or the refusal.
 */
function fenceFor(ctx, body) {
  const { root, found } = workspaceRootOf(ctx, body?.sessionId)
  if (!found) {
    return {
      refusal: {
        code: FAILURE_CODES.outsideWorkspace,
        message: 'the request names no Session this host can resolve',
        details: { sessionResolved: false },
      },
    }
  }
  return { root }
}

/**
 * Send one JSON response.
 *
 * @param {import('node:http').ServerResponse} res - the response.
 * @param {number} status - HTTP status.
 * @param {unknown} body - JSON-serialisable payload.
 */
function sendJson(res, status, body) {
  const text = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(text)
}

/**
 * Send one failed outcome as an HTTP error, keeping the plugin's stable code.
 *
 * The status is a transport hint only: the Client branches on `code`. The new
 * cross-fence codes are mapped onto the existing buckets (policy refusal -> 400,
 * an empty clipboard -> 400, an unreachable clipboard -> 422 like `unsupported`)
 * so no caller sees an unexpected 5xx for a situation it can describe.
 *
 * @param {import('node:http').ServerResponse} res - the response.
 * @param {{ code: string, message: string, details?: object }} outcome - the failure.
 */
function sendFailure(res, outcome) {
  const status = outcome.code === FAILURE_CODES.notFound
    ? 404
    : outcome.code === FAILURE_CODES.invalidName
        || outcome.code === FAILURE_CODES.outsideWorkspace
        || outcome.code === FAILURE_CODES.selfNested
        || outcome.code === FAILURE_CODES.clipboardEmpty
      ? 400
      : outcome.code === FAILURE_CODES.alreadyExists
        ? 409
        : outcome.code === FAILURE_CODES.tooLarge
          ? 413
          : outcome.code === FAILURE_CODES.unsupported
              || outcome.code === FAILURE_CODES.clipboardUnavailable
            ? 422
            : 500
  sendJson(res, status, {
    ok: false,
    code: outcome.code,
    message: outcome.message,
    details: outcome.details ?? {},
  })
}

/**
 * Read and parse a bounded JSON request body.
 *
 * @param {import('node:http').IncomingMessage} req - the request.
 * @returns {Promise<object | null>} the parsed object, or null when unusable.
 */
function readJsonBody(req) {
  return new Promise((settle) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        settle(null)
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (size === 0) {
        settle({})
        return
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        settle(parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null)
      } catch {
        settle(null)
      }
    })
    req.on('error', () => settle(null))
  })
}

/**
 * Install the Host half.
 *
 * @param {object} ctx - owning Cordis context.
 * @param {Partial<typeof Config>} [config] - resolved plugin configuration.
 */
export function apply(ctx, config = {}) {
  const resolved = {
    maxDownloadBytes: Number.isFinite(config?.maxDownloadBytes) ? config.maxDownloadBytes : MAX_DOWNLOAD_BYTES,
    allowPermanentDeleteFallback: config?.allowPermanentDeleteFallback !== false,
  }

  const webServer = ctx.get('webServer')
  if (webServer === undefined) {
    // No browser carrier in this composition: stay inert instead of throwing,
    // so a headless or API-only profile still boots with the plugin installed.
    return
  }

  // Trash capability is probed once per process and cached: it spawns a helper
  // process on Windows, which is far too expensive to repeat per menu open.
  let trashCapability
  const capabilities = async () => {
    if (trashCapability === undefined) {
      trashCapability = probeTrash()
    }
    return trashCapability
  }
  // A failed probe must not poison the cache forever; drop it so the next menu
  // open retries, which recovers after a transient PowerShell failure.
  const capabilitiesSafe = async () => {
    try {
      const value = await capabilities()
      return value
    } catch (error) {
      trashCapability = undefined
      return { supported: false, strategy: 'none', reason: String(error?.message ?? error) }
    }
  }

  // Clipboard capability follows the same probe-once pattern for the same
  // reason: on Windows the probe spawns PowerShell, which is far too expensive
  // to repeat on every menu open.
  let clipboardCapability
  const clipboardCapabilities = async () => {
    if (clipboardCapability === undefined) {
      clipboardCapability = probeClipboard()
    }
    return clipboardCapability
  }
  // Same cache-poisoning guard as the trash probe: a rejected probe is dropped
  // so the next call retries instead of reporting a permanent false.
  const clipboardCapabilitiesSafe = async () => {
    try {
      return await clipboardCapabilities()
    } catch (error) {
      clipboardCapability = undefined
      return { supported: false, strategy: 'none', reason: String(error?.message ?? error) }
    }
  }

  /**
   * Wrap one route: method check, then the handler.
   *
   * Authentication is NOT done here. Every route registered below omits `auth`,
   * which defaults to the web server's `required` policy: the server admits the
   * request only after its own `webserver/authorize` chain (the Connection
   * plugin's credential verifier) has produced a live Peer, and answers 401/403
   * itself otherwise. An earlier version of this plugin re-authenticated by
   * calling `ctx.connection.requestRejection(req)`; that method no longer exists
   * in the running harness, so the call threw on every request and the plugin's
   * own catch-all turned it into a 403 — which is why every menu action and the
   * update check failed with "unauthorized" no matter what the user did.
   *
   * @param {string} method - required HTTP method.
   * @param {(req: object, res: object) => Promise<void>} handler - the body.
   * @returns {(req: object, res: object) => Promise<void>} the wrapped handler.
   */
  const route = (method, handler) => async (req, res) => {
    if (req.method !== method) {
      res.statusCode = 405
      res.setHeader('allow', method)
      res.end()
      return
    }
    try {
      await handler(req, res)
    } catch (error) {
      // Nothing may escape into the carrier: a thrown route would surface as a
      // broken response rather than a readable plugin error.
      sendJson(res, 500, {
        ok: false,
        code: FAILURE_CODES.operationFailed,
        message: String(error?.message ?? error),
        details: {},
      })
    }
  }

  /** GET /capabilities — what this host can do, plus platform facts. */
  const capabilitiesHandler = route('GET', async (_req, res) => {
    const trash = await capabilitiesSafe()
    const clipboard = await clipboardCapabilitiesSafe()
    sendJson(res, 200, {
      ok: true,
      value: {
        platform: process.platform,
        separator: process.platform === 'win32' ? '\\' : '/',
        trash: { supported: trash.supported, strategy: trash.strategy, reason: trash.reason },
        permanentDeleteFallback: resolved.allowPermanentDeleteFallback,
        maxDownloadBytes: resolved.maxDownloadBytes,
        // The save-as flow uses the native directory picker plus a name field,
        // because dsh's desktop shell exposes no save dialog.
        saveAs: 'directory-picker',
        // The OS file-drop clipboard. A headless host legitimately has none, so
        // the Client hides the clipboard actions rather than showing a failure.
        clipboard: {
          supported: clipboard.supported,
          strategy: clipboard.strategy,
          reason: clipboard.reason,
        },
      },
    })
  })

  /** POST /stat — metadata for one path. */
  const statHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await statPath(body.path, fence.root)
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /** POST /rename — rename one entry in place. */
  const renameHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await renamePath(body.path, body.name, fence.root)
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /** POST /remove — trash or permanently delete one entry. */
  const removeHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const mode = body?.options?.mode === 'permanent' ? 'permanent' : 'trash'
    if (mode === 'permanent' && !resolved.allowPermanentDeleteFallback) {
      sendFailure(res, {
        code: FAILURE_CODES.unsupported,
        message: 'permanent deletion is disabled by plugin configuration',
        details: { disabled: true },
      })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await removePath(body.path, { mode }, fence.root)
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /** POST /copy — write a "Save as" copy without touching the source. */
  const copyHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await copyToPath(
      body.path,
      {
        directory: body?.options?.directory,
        name: body?.options?.name,
        overwrite: body?.options?.overwrite === true,
      },
      fence.root,
    )
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /** POST /download — bounded file bytes for the browser-download fallback. */
  const downloadHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await readForDownload(
      body.path,
      { maxBytes: resolved.maxDownloadBytes },
      fence.root,
    )
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /** POST /create — create one new file or directory inside a directory. */
  const createHandler = route('POST', async (req, res) => {
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await createPath(
      body.directory,
      { name: body.name, kind: body.kind === 'directory' ? 'directory' : 'file' },
      fence.root,
    )
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /**
   * GET /clipboard-read — the operating-system clipboard's file drop list.
   *
   * A headless host has no clipboard and that is not an error: the answer is
   * `supported: false` with a reason, so the Sidebar can hide the action.
   *
   * The clipboard is a HOST-WIDE resource, not a workspace one: it holds
   * whatever the user last copied in any application. Reading it therefore
   * carries the same loopback fence as `copy-out`, and for the same reason — a
   * remote browser session must not be able to inspect the host machine's
   * clipboard contents. The plain-text flavour is additionally withheld from
   * every response, because this plugin's feature needs only the file list: a
   * mounted plugin route must not become a way to read arbitrary copied text.
   */
  const clipboardReadHandler = route('GET', async (req, res) => {
    if (!isLoopbackRequest(req)) {
      sendFailure(res, {
        code: FAILURE_CODES.outsideWorkspace,
        message: 'reading the clipboard is only allowed from the host machine itself',
        details: { loopbackRequired: true },
      })
      return
    }
    const outcome = await readClipboard()
    if (!outcome.ok) {
      sendFailure(res, outcome)
      return
    }
    // Withhold the text flavour unconditionally: the feature consumes `files`.
    sendJson(res, 200, { ok: true, value: { ...outcome.value, text: null } })
  })

  /**
   * POST /clipboard-write — put absolute paths on the clipboard as a file list.
   *
   * Loopback-fenced like `clipboard-read`: writing the host's clipboard is a
   * machine-wide side effect that a remote browser session must not trigger.
   */
  const clipboardWriteHandler = route('POST', async (req, res) => {
    if (!isLoopbackRequest(req)) {
      sendFailure(res, {
        code: FAILURE_CODES.outsideWorkspace,
        message: 'writing the clipboard is only allowed from the host machine itself',
        details: { loopbackRequired: true },
      })
      return
    }
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const outcome = await writeClipboard(body.paths)
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /**
   * POST /copy-out — copy workspace entries to a free-form destination.
   *
   * This crosses the workspace fence in the destination direction, so it carries
   * the same loopback fence as `update-apply`: a remote browser session must not
   * be able to dump the workspace onto a path of its choosing. The source stays
   * fenced, so nothing the page was not already allowed to read can be copied.
   */
  const copyOutHandler = route('POST', async (req, res) => {
    if (!isLoopbackRequest(req)) {
      sendFailure(res, {
        code: FAILURE_CODES.outsideWorkspace,
        message: 'copying out is only allowed from the host machine itself',
        details: { loopbackRequired: true },
      })
      return
    }
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await copyOut(
      body.paths,
      {
        destination: body?.options?.destination,
        collision: body?.options?.collision,
        maxBytes: body?.options?.maxBytes,
      },
      fence.root,
    )
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /**
   * POST /paste-in — copy operating-system entries into a workspace directory.
   *
   * Crosses the fence in the source direction, so the destination stays fenced
   * and the loopback rule applies for the same reason as `copy-out`.
   */
  const pasteInHandler = route('POST', async (req, res) => {
    if (!isLoopbackRequest(req)) {
      sendFailure(res, {
        code: FAILURE_CODES.outsideWorkspace,
        message: 'pasting in is only allowed from the host machine itself',
        details: { loopbackRequired: true },
      })
      return
    }
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const fence = fenceFor(ctx, body)
    if (fence.refusal !== undefined) {
      sendFailure(res, fence.refusal)
      return
    }
    const outcome = await pasteIn(
      body.directory,
      {
        sourcePaths: body?.options?.sourcePaths,
        collision: body?.options?.collision,
        maxBytes: body?.options?.maxBytes,
      },
      fence.root,
    )
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  /**
   * GET /update-check — which version is installed, and which one GitHub offers.
   *
   * Reads GitHub only; it never touches the installed package, so it is safe to
   * call from any authorized browser session.
   *
   * `?force=1` bypasses the in-process cache. The dialog's "check again" button
   * sends it: without a bypass that button re-reads a cached answer and appears
   * to do nothing, which is indistinguishable from "there is no update".
   */
  const updateCheckHandler = route('GET', async (req, res) => {
    const force = requestWantsForce(req)
    const outcome = await checkForUpdate({ force })
    if (outcome.ok) {
      sendJson(res, 200, outcome)
      return
    }
    // A check that could not reach GitHub is not an HTTP error: the caller wants
    // the reason rendered, not a failed request. The plugin's own code is kept in
    // `details` so the Client can still branch on it.
    //
    // `hasUpdate`/`upToDate` are deliberately NULL here, never `false`/`true`.
    // A failed check knows nothing about whether an update exists, and an earlier
    // version of this route answered `hasUpdate: false`, which the dialog rendered
    // as "you are on the latest release" — reporting the opposite of the truth,
    // and hiding the very network failure the user needed to see. `checked: false`
    // states plainly that this is an unanswered question.
    sendJson(res, 200, {
      ok: true,
      value: {
        current: outcome.details?.current ?? null,
        latest: null,
        hasUpdate: null,
        upToDate: null,
        checked: false,
        error: outcome.message,
        code: outcome.code,
      },
    })
  })

  /**
   * POST /update-apply — install the newest release of this plugin.
   *
   * This is the only route that changes what is installed, so it carries the
   * deployment's own authorization AND a loopback fence: a remote browser must
   * not be able to reinstall a plugin on the host machine.
   */
  const updateApplyHandler = route('POST', async (req, res) => {
    if (!isLoopbackRequest(req)) {
      sendFailure(res, {
        code: FAILURE_CODES.unsupported,
        message: 'updating the plugin is only allowed from the host machine itself',
        details: { loopbackRequired: true },
      })
      return
    }
    const body = await readJsonBody(req)
    if (body === null) {
      sendJson(res, 400, { ok: false, code: FAILURE_CODES.operationFailed, message: 'the request body is not JSON', details: {} })
      return
    }
    const outcome = await applyUpdate(ctx, { spec: body.spec })
    if (outcome.ok) sendJson(res, 200, outcome)
    else sendFailure(res, outcome)
  })

  // Every registration is an effect: unloading the plugin removes the routes,
  // so nothing survives an uninstall or a hot reload.
  const routes = [
    ['capabilities', capabilitiesHandler],
    ['stat', statHandler],
    ['rename', renameHandler],
    ['remove', removeHandler],
    ['copy', copyHandler],
    ['download', downloadHandler],
    ['create', createHandler],
    ['clipboard-read', clipboardReadHandler],
    ['clipboard-write', clipboardWriteHandler],
    ['copy-out', copyOutHandler],
    ['paste-in', pasteInHandler],
    ['update-check', updateCheckHandler],
    ['update-apply', updateApplyHandler],
  ]
  for (const [name, handler] of routes) {
    ctx.effect(
      () => webServer.register({
        kind: 'exact',
        path: `${ROUTE_PREFIX}${name}`,
        handler,
      }),
      `dsh-file-extension: ${name}`,
    )
  }

  ctx.logger?.info?.('dsh-file-extension: file menu routes registered')
}

export { ROUTE_PREFIX }
