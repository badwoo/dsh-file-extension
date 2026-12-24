window.__ModuleLoader__.load({
  id: "dsh-file-extension",
  factory(require) {
    const module = { exports: {} };
    const exports = module.exports;
    (function (module, exports, require) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.js
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  fileAddress: () => fileAddress,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react4 = require("react");

// src/client/api.js
var BASE = "/api/dsh-file-extension/";
async function post(method, body, signal) {
  try {
    const response = await fetch(`${BASE}${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
      signal
    });
    return await readResult(response);
  } catch (error) {
    return transportFailure(error);
  }
}
async function get(method, signal, force = false) {
  try {
    const response = await fetch(`${BASE}${method}${force ? "?force=1" : ""}`, {
      method: "GET",
      credentials: "same-origin",
      signal
    });
    return await readResult(response);
  } catch (error) {
    return transportFailure(error);
  }
}
async function readResult(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (payload !== null && typeof payload === "object" && payload.ok === true) {
    return { ok: true, value: payload.value ?? {} };
  }
  if (payload !== null && typeof payload === "object" && payload.ok === false) {
    return {
      ok: false,
      code: String(payload.code ?? "file-extension/operation-failed"),
      message: String(payload.message ?? `HTTP ${String(response.status)}`),
      details: payload.details ?? {}
    };
  }
  return {
    ok: false,
    code: "file-extension/operation-failed",
    message: response.status === 401 || response.status === 403 ? "the request was not authorized" : `HTTP ${String(response.status)}`,
    details: {}
  };
}
function transportFailure(error) {
  if (error?.name === "AbortError") {
    return { ok: false, code: "file-extension/cancelled", message: "the request was cancelled", details: {} };
  }
  return {
    ok: false,
    code: "file-extension/operation-failed",
    message: String(error?.message ?? error),
    details: {}
  };
}
var cachedCapabilities;
function hostCapabilities() {
  if (cachedCapabilities !== void 0) return cachedCapabilities;
  cachedCapabilities = get("capabilities").then((result) => {
    if (!result.ok) {
      cachedCapabilities = void 0;
      return null;
    }
    return result.value;
  });
  return cachedCapabilities;
}
function invalidateCapabilities() {
  cachedCapabilities = void 0;
}
var api = {
  /** Metadata for one path. */
  stat: (path, sessionId) => post("stat", { path, sessionId }),
  /** Rename one entry in place. */
  rename: (path, name, sessionId) => post("rename", { path, name, sessionId }),
  /** Trash or permanently delete one entry. */
  remove: (path, mode, sessionId) => post("remove", { path, options: { mode }, sessionId }),
  /** Write a "Save as" copy. */
  copy: (path, options, sessionId) => post("copy", { path, options, sessionId }),
  /** Read a file for the browser-download fallback. */
  download: (path, sessionId) => post("download", { path, sessionId }),
  /** Create one new file or folder inside a directory. */
  create: (directory, name, kind, sessionId) => post("create", { directory, name, kind, sessionId }),
  /**
   * Copy entries from the workspace out to a chosen folder.
   *
   * The one route that may write outside the workspace fence, which is why the
   * Host still requires the SOURCE to be inside it; see `CROSS_FENCE_ROUTES`.
   */
  copyOut: (paths, options, sessionId) => post("copy-out", { paths, options, sessionId }),
  /**
   * Copy entries from the operating system clipboard into a workspace folder.
   *
   * The mirror of {@link api.copyOut}: the DESTINATION is fenced instead, so the
   * page can never plant files outside its own workspace.
   */
  pasteIn: (directory, options, sessionId) => post("paste-in", { directory, options, sessionId }),
  /** Read what the host's OS clipboard currently holds. */
  clipboardRead: () => get("clipboard-read"),
  /** Put paths on the host's OS clipboard as a file drop list. */
  clipboardWrite: (paths) => post("clipboard-write", { paths }),
  /** Read the installed and available plugin versions. */
  updateCheck: (options) => get("update-check", void 0, options?.force === true),
  /** Install the newest release of this plugin. */
  updateApply: (sessionId, spec) => post("update-apply", { sessionId, spec })
};

// src/client/controller.js
var ROW_SELECTOR = "[data-files-entry][data-files-path]";
function rowOf(target) {
  if (!(target instanceof Element)) return null;
  const row = target.closest(ROW_SELECTOR);
  return row instanceof HTMLElement ? row : null;
}
function entryOf(row) {
  const path = row.dataset.filesPath;
  if (typeof path !== "string" || path === "") return null;
  const kind = row.dataset.filesEntry;
  if (kind !== "file" && kind !== "directory" && kind !== "other") return null;
  return { path, kind, name: baseName(path), row };
}
function baseName(path) {
  const normalized = path.replace(/[\\/]+$/, "");
  const cut = Math.max(normalized.lastIndexOf("/"), normalized.lastIndexOf("\\"));
  return cut < 0 ? normalized : normalized.slice(cut + 1);
}
function dirName(path) {
  const normalized = path.replace(/[\\/]+$/, "");
  const cut = Math.max(normalized.lastIndexOf("/"), normalized.lastIndexOf("\\"));
  if (cut <= 0) return normalized;
  return normalized.slice(0, cut);
}
function relativeTo(path, root) {
  if (typeof root !== "string" || root === "") return path;
  const normalizedPath = path.replace(/\\/g, "/");
  const normalizedRoot = root.replace(/\\/g, "/").replace(/\/+$/, "");
  if (normalizedPath === normalizedRoot) return "";
  const prefix = `${normalizedRoot}/`;
  if (normalizedPath.startsWith(prefix)) return normalizedPath.slice(prefix.length);
  return normalizedPath;
}
function mentionFor(path, kind = "file") {
  const directory = kind === "directory";
  const target = directory ? `${path}/` : path;
  if (/[\u0000-\u001f\u007f-\u009f"]/u.test(target)) return null;
  if (!/\s/u.test(target)) return `@${target}`;
  if (directory) return `@"${target}`;
  return `@"${target}"`;
}
function attachRowObservers(handlers) {
  let hovered = null;
  const onMouseOver = (event) => {
    const row = rowOf(event.target);
    const entry = row === null ? null : entryOf(row);
    const key = entry === null ? null : entry.path;
    const previousKey = hovered === null ? null : hovered.path;
    if (key === previousKey) return;
    hovered = entry;
    handlers.onHoverChange(entry);
  };
  const onMouseOut = (event) => {
    const row = rowOf(event.target);
    if (row === null || hovered === null) return;
    const next = event.relatedTarget;
    if (next instanceof Node && row.contains(next)) return;
    hovered = null;
    handlers.onHoverChange(null);
  };
  const onContextMenu = (event) => {
    const row = rowOf(event.target);
    if (row === null) {
      if (isBlankTreeArea(event.target)) {
        const root = treeRoot();
        if (root === null) return;
        event.preventDefault();
        event.stopPropagation();
        handlers.onBlankContextMenu(event, root);
      }
      return;
    }
    const entry = entryOf(row);
    if (entry === null) return;
    event.preventDefault();
    event.stopPropagation();
    handlers.onContextMenu(entry, event);
  };
  const onScroll = () => {
    handlers.onTreeMutated();
  };
  document.addEventListener("mouseover", onMouseOver, true);
  document.addEventListener("mouseout", onMouseOut, true);
  document.addEventListener("contextmenu", onContextMenu, true);
  document.addEventListener("scroll", onScroll, true);
  const isOwnMutation = (record) => {
    if (record.target instanceof Element && record.target.closest(".dfx-root, .dfx-row-at, .dfx-rename-input") !== null) {
      return true;
    }
    for (const node of record.addedNodes) {
      if (node instanceof Element && (node.classList.contains("dfx-row-at") || node.closest?.(".dfx-root") !== null)) return true;
    }
    for (const node of record.removedNodes) {
      if (node instanceof Element && node.classList.contains("dfx-row-at")) return true;
    }
    if (record.type === "attributes" && record.attributeName === "data-dfx-hover") return true;
    return false;
  };
  const observer = new MutationObserver((records) => {
    if (records.every(isOwnMutation)) return;
    handlers.onTreeMutated();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-files-path"] });
  return () => {
    document.removeEventListener("mouseover", onMouseOver, true);
    document.removeEventListener("mouseout", onMouseOut, true);
    document.removeEventListener("contextmenu", onContextMenu, true);
    document.removeEventListener("scroll", onScroll, true);
    observer.disconnect();
  };
}
function findRow(path) {
  for (const candidate of document.querySelectorAll(ROW_SELECTOR)) {
    if (candidate instanceof HTMLElement && candidate.dataset.filesPath === path) return candidate;
  }
  return null;
}
function treeBody() {
  const body = document.querySelector("[data-files-body]");
  return body instanceof HTMLElement ? body : null;
}
function treeRoot() {
  const container = document.querySelector('[data-files-state="tree"]');
  const root = container?.getAttribute("data-files-root");
  return typeof root === "string" && root !== "" ? root : null;
}
function isBlankTreeArea(target) {
  if (!(target instanceof Element)) return false;
  const body = treeBody();
  if (body === null || !body.contains(target)) return false;
  return target.closest(ROW_SELECTOR) === null;
}

// src/client/store.js
function createStore(initial) {
  let state = initial;
  const listeners = /* @__PURE__ */ new Set();
  return {
    get: () => state,
    set(patch) {
      const next = { ...state, ...patch };
      let changed = false;
      for (const key of Object.keys(patch)) {
        if (!Object.is(state[key], next[key])) {
          changed = true;
          break;
        }
      }
      if (!changed) return;
      state = next;
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "\u2014";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

// src/client/actions.js
var TOAST_MS = 2600;
var CLIPBOARD_CACHE_MS = 2e3;
var OFFICIAL_REFERENCE_SOURCE = "reference";
function createController(deps) {
  const { t } = deps;
  const store = createStore({
    /** The open context menu, or null. */
    menu: null,
    /** The hovered row entry, or null. */
    hover: null,
    /** The active dialog descriptor, or null. */
    dialog: null,
    /** The entry being renamed inline, or null. */
    renaming: null,
    /** A rename validation message shown under the inline editor. */
    renameError: null,
    /** A creation validation message shown under the new-entry prompt. */
    createError: null,
    /** Visible toasts. */
    toasts: [],
    /** True while a Host request is in flight. */
    busy: false,
    /** The pending update check result, or null while none has been read. */
    update: null,
    /** True while the update check or apply is running. */
    updateBusy: false,
    /** Bumped whenever the tree mutates, so overlays re-measure. */
    revision: 0,
    /** Host capabilities, once read. */
    capabilities: null,
    /**
     * Whether the deployment can reveal a path in a file manager.
     * `null` until the session Remote has answered, so a menu that opens before
     * the answer arrives does not wrongly disable the row.
     */
    canReveal: null,
    /**
     * Whether the host has an operating system clipboard that can carry files.
     *
     * Starts `false`, not `null`: the menu builder is synchronous and has no way
     * to wait for a probe, so the safe reading of "not known yet" is "no". A menu
     * that opens before the answer arrives therefore shows the clipboard verbs
     * disabled with a reason, and the overlay enables them once the probe lands a
     * moment later. The alternative — optimistically enabled — would render an
     * action that only fails when clicked.
     */
    clipboardSupported: false,
    /** Whether that clipboard currently holds files, so "Paste Here" can run. */
    clipboardHasFiles: false,
    /** The host's own explanation when the clipboard is unusable, or null. */
    clipboardReason: null,
    /** A refusal shown inline in the transfer dialog. */
    transferError: null
  });
  let toastSeq = 0;
  const timers = /* @__PURE__ */ new Set();
  let capabilitiesInFlight;
  let clipboardCache = null;
  let clipboardInFlight;
  const toast = (text, level = "info") => {
    toastSeq += 1;
    const id = toastSeq;
    const next = [...store.get().toasts, { id, text, level }];
    store.set({ toasts: next });
    const timer = setTimeout(() => {
      timers.delete(timer);
      store.set({ toasts: store.get().toasts.filter((entry) => entry.id !== id) });
    }, TOAST_MS);
    timers.add(timer);
  };
  const dispose = () => {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
  };
  const describeFailure = (failure) => {
    const code = String(failure.code ?? "");
    const reason = failure.details?.reason;
    if (code.endsWith("/invalid-name") && typeof reason === "string") {
      return t(`error.${reason}`);
    }
    if (code.endsWith("/already-exists")) return t("error.alreadyExists");
    if (code.endsWith("/not-found")) return t("error.notFound");
    if (code.endsWith("/not-regular-file")) return t("error.notRegularFile");
    if (code.endsWith("/not-directory")) return t("error.notDirectory");
    if (code.endsWith("/outside-workspace")) return t("error.outsideWorkspace");
    if (code.endsWith("/too-large")) return t("error.tooLarge");
    if (code.endsWith("/unsupported")) return t("error.unsupported");
    if (code.endsWith("/clipboard-empty")) return t("error.clipboardEmpty");
    if (code.endsWith("/clipboard-unavailable")) return t("error.clipboardUnavailable");
    if (code.endsWith("/self-nested")) return t("error.selfNested");
    if (/permission|denied/i.test(String(failure.message))) return t("error.permission");
    return t("error.operationFailed", { message: failure.message });
  };
  const ensureCapabilities = async () => {
    if (capabilitiesInFlight === void 0) {
      const known = store.get().capabilities;
      const revealKnown = store.get().canReveal;
      capabilitiesInFlight = Promise.all([
        known === null ? hostCapabilities() : null,
        revealKnown === null && typeof deps.canReveal === "function" ? deps.canReveal() : null
      ]).then(([host, reveal2]) => {
        const patch = {};
        if (host !== null && host !== void 0) patch.capabilities = host;
        if (reveal2 !== null && reveal2 !== void 0) patch.canReveal = reveal2;
        if (Object.keys(patch).length > 0) store.set(patch);
      }).finally(() => {
        capabilitiesInFlight = void 0;
      });
    }
    await capabilitiesInFlight;
  };
  const canAddToChat = () => deps.composer() !== void 0;
  const invalidateClipboard = () => {
    clipboardCache = null;
  };
  const clipboardState = async (force = false) => {
    const now = Date.now();
    if (!force && clipboardCache !== null && now - clipboardCache.at < CLIPBOARD_CACHE_MS) {
      return clipboardCache.value;
    }
    if (clipboardInFlight !== void 0) return clipboardInFlight;
    clipboardInFlight = api.clipboardRead().then((result) => {
      if (!result.ok) {
        const value3 = {
          supported: false,
          files: [],
          text: null,
          reason: describeFailure(result)
        };
        clipboardCache = { at: Date.now(), value: value3 };
        return value3;
      }
      const payload = result.value ?? {};
      const files = Array.isArray(payload.files) ? payload.files.filter((entry) => typeof entry === "string" && entry !== "") : [];
      const value2 = {
        supported: payload.supported === true,
        files,
        text: typeof payload.text === "string" ? payload.text : null,
        reason: typeof payload.reason === "string" && payload.reason !== "" ? payload.reason : null
      };
      clipboardCache = { at: Date.now(), value: value2 };
      return value2;
    }).finally(() => {
      clipboardInFlight = void 0;
    });
    const value = await clipboardInFlight;
    store.set({
      clipboardSupported: value.supported,
      clipboardHasFiles: value.supported && value.files.length > 0,
      clipboardReason: value.reason
    });
    return value;
  };
  const clipboardHasFiles = () => {
    const state = store.get();
    void clipboardState();
    return {
      supported: state.clipboardSupported === true,
      hasFiles: state.clipboardSupported === true && state.clipboardHasFiles === true,
      reason: state.clipboardReason
    };
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        return ok;
      } catch {
        return false;
      }
    }
  };
  const addToChat = (entry) => {
    const composer = deps.composer();
    if (composer === void 0) {
      toast(t("menu.addToChat.disabled"), "error");
      return false;
    }
    const relative = relativeTo(entry.path, deps.workspaceRoot());
    const mention = mentionFor(relative, entry.kind);
    if (mention === null) {
      toast(t("menu.addToChat.disabled"), "error");
      return false;
    }
    const span = composer.captureInsertion();
    const inserted = deps.insertReference(entry, {
      source: OFFICIAL_REFERENCE_SOURCE,
      // A directory is referenced with its trailing slash, which is how the
      // grammar tells folder from file, and is what makes a folder chip a folder.
      ref: mention,
      label: entry.kind === "directory" ? `${baseName(entry.path)}/` : baseName(entry.path),
      appearance: entry.kind === "directory" ? "folder" : "file",
      clipboardText: mention
    }, span);
    if (!inserted) {
      const text = composer.insertText(`${mention} `, composer.captureInsertion());
      if (!text) {
        toast(t("toast.mentionFailed"), "error");
        return false;
      }
    }
    toast(t("toast.addedToChat"), "success");
    return true;
  };
  const openInTab = (entry) => {
    try {
      deps.openResource(entry.path);
    } catch (error) {
      toast(t("toast.openFailed"), "error");
      console.error("[dsh-file-extension] open in tab failed:", error);
    }
  };
  const reveal = async (entry) => {
    try {
      const ok = await deps.reveal(entry.path);
      if (!ok) toast(t("toast.revealFailed"), "error");
    } catch (error) {
      toast(t("toast.revealFailed"), "error");
      console.error("[dsh-file-extension] reveal failed:", error);
    }
  };
  const openCopyToDialog = async (entry) => {
    await ensureCapabilities();
    store.set({
      dialog: {
        kind: "transfer",
        direction: "copyTo",
        sources: [{ path: entry.path, name: entry.name, kind: entry.kind }],
        destination: "",
        // The same capability the save-as flow uses: without the native picker
        // the user can still type a path, so this only controls the button.
        canPick: store.get().capabilities?.saveAs === "directory-picker"
      },
      transferError: null
    });
  };
  const confirmCopyTo = async (destination, collision) => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "transfer" || dialog.direction !== "copyTo") return;
    const sources = dialog.sources ?? [];
    if (sources.length === 0) return;
    store.set({ busy: true, transferError: null });
    const result = await api.copyOut(
      sources.map((source) => source.path),
      { destination, collision },
      deps.sessionId()
    );
    store.set({ busy: false });
    if (!result.ok) {
      const message = describeFailure(result);
      store.set({ transferError: message });
      return;
    }
    const value = result.value ?? {};
    const copied = Array.isArray(value.copied) ? value.copied : [];
    const skipped = Array.isArray(value.skipped) ? value.skipped : [];
    store.set({ dialog: null, transferError: null });
    if (copied.length === 0) {
      const reason = skipped[0]?.reason;
      toast(
        typeof reason === "string" ? t("toast.copyOutFailed", { message: reason }) : t("toast.transferNothing"),
        "error"
      );
      return;
    }
    toast(t("toast.copiedOut", {
      count: String(copied.length),
      path: typeof value.destination === "string" ? value.destination : destination
    }), "success");
    if (skipped.length > 0) toast(t("toast.transferSkipped", { count: String(skipped.length) }), "error");
    deps.afterMutation();
  };
  const copyFiles = async (entry) => {
    const state = await clipboardState();
    if (!state.supported) {
      toast(t("toast.clipboardUnavailable", {
        message: state.reason ?? t("error.clipboardUnavailable")
      }), "error");
      return;
    }
    const result = await api.clipboardWrite([entry.path]);
    invalidateClipboard();
    if (!result.ok) {
      toast(t("toast.copyOutFailed", { message: describeFailure(result) }), "error");
      return;
    }
    const written = Number(result.value?.written ?? 0);
    if (!Number.isFinite(written) || written < 1) {
      toast(t("toast.copyFailed"), "error");
      return;
    }
    toast(t("toast.copiedToClipboard"), "success");
    void clipboardState(true);
  };
  const openPasteFromDialog = async (entry) => {
    await ensureCapabilities();
    const state = await clipboardState(true);
    if (!state.supported) {
      toast(t("toast.clipboardUnavailable", {
        message: state.reason ?? t("error.clipboardUnavailable")
      }), "error");
      return;
    }
    if (state.files.length === 0) {
      toast(t("toast.clipboardEmpty"), "error");
      return;
    }
    store.set({
      dialog: {
        kind: "transfer",
        direction: "pasteFrom",
        // The clipboard gives absolute paths and nothing else, so the name is
        // derived locally purely for display.
        sources: state.files.map((path) => ({ path, name: baseName(path), kind: "file" })),
        destination: entry.path,
        canPick: store.get().capabilities?.saveAs === "directory-picker"
      },
      transferError: null
    });
  };
  const confirmPasteFrom = async (directory, collision) => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "transfer" || dialog.direction !== "pasteFrom") return;
    const sources = dialog.sources ?? [];
    if (sources.length === 0) return;
    store.set({ busy: true, transferError: null });
    const result = await api.pasteIn(
      directory,
      { sourcePaths: sources.map((source) => source.path), collision },
      deps.sessionId()
    );
    store.set({ busy: false });
    if (!result.ok) {
      const code = String(result.code ?? "");
      const message = code.endsWith("/self-nested") ? t("error.selfNested") : describeFailure(result);
      store.set({ transferError: message });
      return;
    }
    const value = result.value ?? {};
    const copied = Array.isArray(value.copied) ? value.copied : [];
    const skipped = Array.isArray(value.skipped) ? value.skipped : [];
    store.set({ dialog: null, transferError: null });
    if (copied.length === 0) {
      const reason = skipped[0]?.reason;
      toast(
        typeof reason === "string" ? t("toast.pasteFailed", { message: reason }) : t("toast.transferNothing"),
        "error"
      );
      return;
    }
    toast(t("toast.pastedIn", {
      count: String(copied.length),
      path: typeof value.directory === "string" ? value.directory : directory
    }), "success");
    if (skipped.length > 0) toast(t("toast.transferSkipped", { count: String(skipped.length) }), "error");
    deps.afterMutation();
  };
  const runMenuAction = async (action) => {
    const menu = store.get().menu;
    store.set({ menu: null });
    if (menu === null) return;
    const entry = { path: menu.path, name: menu.name, kind: menu.kind };
    switch (action) {
      case "reveal":
        await reveal(entry);
        return;
      case "addToChat":
        addToChat(entry);
        return;
      case "openInTab":
        openInTab(entry);
        return;
      case "copyAbsolutePath": {
        const ok = await copyText(entry.path);
        toast(ok ? t("toast.pathCopied") : t("toast.copyFailed"), ok ? "success" : "error");
        return;
      }
      case "copyRelativePath": {
        const relative = relativeTo(entry.path, deps.workspaceRoot());
        const ok = await copyText(relative);
        toast(ok ? t("toast.pathCopied") : t("toast.copyFailed"), ok ? "success" : "error");
        return;
      }
      case "copyTo":
        await openCopyToDialog(entry);
        return;
      case "copyFiles":
        await copyFiles(entry);
        return;
      case "pasteFrom":
        await openPasteFromDialog(entry);
        return;
      case "rename":
        startInlineRename(entry);
        return;
      case "newFile":
        openCreateDialog("file", entry);
        return;
      case "newFolder":
        openCreateDialog("directory", entry);
        return;
      case "update":
        await checkUpdate();
        return;
      case "delete":
        await openDeleteDialog(entry);
        return;
      case "saveAs":
        await openSaveAsDialog(entry);
        return;
      default:
        return;
    }
  };
  const openCreateDialog = (kind, entry) => {
    store.set({
      dialog: {
        kind: "create",
        createKind: kind,
        entry: { path: entry.path, name: entry.name, kind: entry.kind }
      },
      createError: null
    });
  };
  const confirmCreate = async (name) => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "create") return;
    store.set({ busy: true, createError: null });
    const result = await api.create(dialog.entry.path, name, dialog.createKind, deps.sessionId());
    if (result.ok) {
      store.set({ dialog: null, busy: false });
      toast(t("toast.created", { name: result.value.name ?? name }), "success");
      deps.afterMutation();
      return;
    }
    store.set({ busy: false, createError: describeFailure(result) });
  };
  const checkUpdate = async (options = {}) => {
    store.set({ dialog: { kind: "update", stage: "checking" }, updateBusy: true });
    const result = await api.updateCheck(options);
    store.set({ updateBusy: false });
    if (!result.ok) {
      store.set({ dialog: { kind: "update", stage: "error", message: describeFailure(result) } });
      return;
    }
    if (result.value.checked === false || result.value.error !== void 0) {
      const message = String(result.value.error ?? t("dialog.update.failed", { message: "" }));
      store.set({
        update: result.value,
        dialog: { kind: "update", stage: "error", info: result.value, message }
      });
      return;
    }
    if (result.value.hasUpdate === null) {
      store.set({
        update: result.value,
        dialog: { kind: "update", stage: "error", info: result.value, message: String(result.value.note ?? "") }
      });
      return;
    }
    store.set({
      update: result.value,
      dialog: { kind: "update", stage: "ready", info: result.value }
    });
  };
  const applyUpdate = async () => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "update") return;
    store.set({ updateBusy: true, dialog: { kind: "update", stage: "applying", info: dialog.info } });
    const result = await api.updateApply(deps.sessionId());
    store.set({ updateBusy: false });
    if (!result.ok) {
      const message = describeFailure(result);
      store.set({ dialog: { kind: "update", stage: "error", message }, updateBusy: false });
      toast(t("toast.updateApplyFailed", { message }), "error");
      return;
    }
    const value = result.value ?? {};
    if (value.applied !== true) {
      store.set({ dialog: { kind: "update", stage: "manual", info: value } });
      return;
    }
    store.set({ dialog: { kind: "update", stage: "done", info: value } });
    toast(value.restartRequired === true ? t("toast.updateRestart") : t("toast.updateApplied"), "success");
  };
  const openDeleteDialog = async (entry) => {
    await ensureCapabilities();
    const trashSupported = store.get().capabilities?.trash?.supported === true;
    store.set({
      dialog: {
        kind: "delete",
        entry,
        permanent: !trashSupported
      }
    });
  };
  const openSaveAsDialog = async (entry) => {
    await ensureCapabilities();
    const info = await api.stat(entry.path, deps.sessionId());
    const bytes = info.ok ? Number(info.value.bytes ?? 0) : void 0;
    const canWrite = store.get().capabilities?.saveAs === "directory-picker";
    store.set({
      dialog: {
        kind: "saveAs",
        // The source's folder is the natural default destination, and it is the
        // value the editable field starts from.
        entry: { ...entry, bytes, suggestedDirectory: dirName(entry.path) },
        canWrite
      }
    });
  };
  const closeDialog = () => {
    store.set({ dialog: null, busy: false, transferError: null });
  };
  const confirmDelete = async (permanent) => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "delete") return;
    store.set({ busy: true });
    const result = await api.remove(dialog.entry.path, permanent ? "permanent" : "trash", deps.sessionId());
    if (result.ok) {
      store.set({ dialog: null, busy: false });
      toast(permanent ? t("toast.deletePermanent") : t("toast.deleteTrashed"), "success");
      deps.closePreview(dialog.entry.path);
      return;
    }
    if (result.details?.trashUnavailable === true) {
      invalidateCapabilities();
      const allowPermanent = result.details?.disabled === true ? false : true;
      if (!allowPermanent) {
        store.set({ busy: false, capabilities: null });
        toast(t("error.unsupported"), "error");
        return;
      }
      store.set({
        busy: false,
        capabilities: null,
        dialog: { kind: "delete", entry: dialog.entry, permanent: true }
      });
      return;
    }
    store.set({ busy: false });
    toast(describeFailure(result), "error");
  };
  const startInlineRename = (entry) => {
    store.set({
      renaming: { path: entry.path, name: entry.name, kind: entry.kind },
      renameError: null,
      menu: null,
      hover: null
    });
  };
  const cancelInlineRename = () => {
    store.set({ renaming: null, renameError: null, busy: false });
  };
  const commitInlineRename = async (name) => {
    const renaming = store.get().renaming;
    if (renaming === null) return;
    store.set({ busy: true, renameError: null });
    const result = await api.rename(renaming.path, name, deps.sessionId());
    if (result.ok) {
      store.set({ renaming: null, busy: false });
      toast(t("toast.renameSuccess", { name }), "success");
      deps.afterMutation();
      return;
    }
    store.set({ busy: false, renameError: describeFailure(result) });
  };
  const pickDirectory = (suggestedName) => deps.pickDirectory(suggestedName);
  const confirmSaveAs = async (name, directory) => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "saveAs") return;
    store.set({ busy: true });
    const canWrite = dialog.canWrite === true;
    if (!canWrite) {
      const result2 = await api.download(dialog.entry.path, deps.sessionId());
      store.set({ busy: false });
      if (!result2.ok) {
        toast(t("toast.saveAsFailed", { message: describeFailure(result2) }), "error");
        return;
      }
      deps.download(result2.value.name, result2.value.data);
      store.set({ dialog: null });
      toast(t("toast.savedAs", { path: result2.value.name }), "success");
      return;
    }
    const result = await api.copy(
      dialog.entry.path,
      { directory, name, overwrite: false },
      deps.sessionId()
    );
    if (result.ok) {
      store.set({ dialog: null, busy: false });
      toast(t("toast.savedAs", { path: result.value.path }), "success");
      deps.afterMutation();
      return;
    }
    if (result.details?.name !== void 0 || result.code.endsWith("/already-exists")) {
      store.set({ busy: false, dialog: { kind: "overwrite", name, directory, entry: dialog.entry } });
      return;
    }
    store.set({ busy: false });
    toast(t("toast.saveAsFailed", { message: describeFailure(result) }), "error");
  };
  const confirmOverwrite = async () => {
    const dialog = store.get().dialog;
    if (dialog === null || dialog.kind !== "overwrite") return;
    store.set({ busy: true });
    const result = await api.copy(
      dialog.entry.path,
      { directory: dialog.directory, name: dialog.name, overwrite: true },
      deps.sessionId()
    );
    store.set({ busy: false });
    if (result.ok) {
      store.set({ dialog: null });
      toast(t("toast.savedAs", { path: result.value.path }), "success");
      deps.afterMutation();
      return;
    }
    toast(t("toast.saveAsFailed", { message: describeFailure(result) }), "error");
  };
  const openMenu = (entry, event) => {
    store.set({
      menu: {
        path: entry.path,
        name: entry.name,
        kind: entry.kind,
        anchor: { x: event.clientX, y: event.clientY }
      }
    });
  };
  const openBlankMenu = (event, root) => {
    store.set({
      menu: {
        path: root,
        name: baseName(root),
        kind: "root",
        anchor: { x: event.clientX, y: event.clientY }
      }
    });
  };
  const attach = () => attachRowObservers({
    onContextMenu: (entry, event) => {
      void ensureCapabilities();
      void clipboardState();
      openMenu(entry, event);
    },
    onBlankContextMenu: (event, root) => {
      void clipboardState();
      openBlankMenu(event, root);
    },
    onHoverChange: (entry) => {
      const renaming = store.get().renaming;
      if (renaming !== null && entry !== null && renaming.path === entry.path) {
        store.set({ hover: null });
        return;
      }
      store.set({ hover: entry });
    },
    onRowRemoved: () => {
      store.set({ revision: store.get().revision + 1 });
    },
    onTreeMutated: () => {
      store.set({ revision: store.get().revision + 1 });
    }
  });
  return {
    store,
    t,
    attach,
    dispose,
    runMenuAction,
    addToChat,
    openMenu,
    openBlankMenu,
    canAddToChat,
    ensureCapabilities,
    closeDialog,
    confirmDelete,
    startInlineRename,
    cancelInlineRename,
    commitInlineRename,
    pickDirectory,
    confirmSaveAs,
    confirmOverwrite,
    confirmCreate,
    checkUpdate,
    applyUpdate,
    clipboardState,
    clipboardHasFiles,
    invalidateClipboard,
    confirmCopyTo,
    confirmPasteFrom
  };
}

// src/client/locales.js
var NS = "dshFileExtension";
var en = {
  "menu.reveal": "Reveal in File Manager",
  "menu.reveal.disabled": "This host cannot open a system file manager",
  "menu.addToChat": "Add to Conversation",
  "menu.addToChat.disabled": "No conversation is open for this file",
  "menu.openInTab": "Open in New Tab",
  "menu.saveAs": "Save As\u2026",
  "menu.copyPath": "Copy Path",
  "menu.copyAbsolutePath": "Copy Absolute Path",
  "menu.copyRelativePath": "Copy Relative Path",
  "menu.copyTo": "Copy To\u2026",
  "menu.copyFiles": "Copy Files",
  "menu.pasteFrom": "Paste Here",
  "menu.pasteFrom.disabled": "The clipboard holds no files",
  "menu.clipboard.disabled": "This host has no system clipboard",
  "menu.rename": "Rename",
  "menu.delete": "Delete",
  "menu.deleteDirectory": "Delete Folder",
  "menu.newFile": "New File",
  "menu.newFolder": "New Folder",
  "menu.update": "Check for Updates\u2026",
  "toast.pathCopied": "Path copied",
  "toast.addedToChat": "Added to the conversation",
  "toast.renameSuccess": "Renamed to \u201C{name}\u201D",
  "toast.deleteTrashed": "Moved to the recycle bin",
  "toast.deletePermanent": "Deleted permanently",
  "toast.savedAs": "Saved a copy to {path}",
  "toast.saveAsFailed": "Save as failed: {message}",
  "toast.openFailed": "Could not open the file",
  "toast.revealFailed": "Could not reveal the file",
  "toast.copyFailed": "Could not copy to the clipboard",
  "toast.copiedOut": "Copied {count} item(s) to {path}",
  "toast.copyOutFailed": "Copy failed: {message}",
  "toast.copiedToClipboard": "Files copied \u2014 paste them in Explorer or Finder",
  "toast.clipboardUnavailable": "The clipboard is unavailable: {message}",
  "toast.clipboardEmpty": "The clipboard holds no files",
  "toast.pastedIn": "Pasted {count} item(s) into {path}",
  "toast.pasteFailed": "Paste failed: {message}",
  "toast.transferSkipped": "{count} item(s) were skipped",
  "toast.transferNothing": "Nothing was copied",
  "toast.unavailable": "Not available on this host: {message}",
  "toast.created": "Created {name}",
  "toast.mentionFailed": "Could not insert the reference; reopen the conversation and retry",
  "toast.updateUpToDate": "dsh-file-extension {version} is the latest release",
  "toast.updateAvailable": "dsh-file-extension {latest} is available (installed: {current})",
  "toast.updateApplyFailed": "Update failed: {message}",
  "toast.updateFailed": "Could not check for updates: {message}",
  "toast.updateStarted": "Updating dsh-file-extension\u2026",
  "toast.updateRestart": "Updated. Restart the harness to load the new version.",
  "toast.updateApplied": "Update installed",
  "dialog.newFile.title": "New File",
  "dialog.newFile.body": "Create a file in \u201C{name}\u201D.",
  "dialog.newFolder.title": "New Folder",
  "dialog.newFolder.body": "Create a folder in \u201C{name}\u201D.",
  "dialog.newEntry.label": "Name",
  "dialog.newEntry.confirm": "Create",
  "dialog.update.title": "Plugin Update",
  "dialog.update.current": "Installed version",
  "dialog.update.latest": "Latest release",
  "dialog.update.checking": "Checking GitHub\u2026",
  "dialog.update.upToDate": "You are on the latest release.",
  "dialog.update.available": "A newer release is available.",
  "dialog.update.apply": "Update Now",
  "dialog.update.applying": "Updating\u2026",
  "dialog.update.manual": "This deployment cannot update itself in place. Run this in a terminal, then restart the harness:",
  "dialog.update.manualUnusable": "This profile is managed by the desktop application, so the command cannot be run here. Update the plugin from the application\u2019s plugin settings instead.",
  "dialog.update.restart": "The update is installed. Restart the harness to load it.",
  "dialog.update.failed": "The check failed: {message}",
  "dialog.update.unresolved": "The update check could not be completed, so it is unknown whether a newer release exists. This is NOT a statement that you are up to date.",
  "dialog.update.recheck": "Check Again",
  "dialog.delete.title": "Delete \u201C{name}\u201D?",
  "dialog.delete.body": "The file will be moved to the recycle bin and can be restored from there.",
  "dialog.delete.bodyDirectory": "The folder and everything inside it will be moved to the recycle bin and can be restored from there.",
  "dialog.delete.bodyPermanent": "This action permanently deletes the file and cannot be undone.",
  "dialog.delete.bodyPermanentDirectory": "This action permanently deletes the folder and everything inside it, and cannot be undone.",
  "dialog.delete.confirm": "Delete",
  "dialog.delete.confirmPermanent": "Delete Permanently",
  "dialog.rename.title": "Rename",
  "dialog.rename.label": "New name",
  "dialog.rename.confirm": "Rename",
  "dialog.saveAs.title": "Save a Copy",
  "dialog.saveAs.name": "File name",
  "dialog.saveAs.directory": "Destination folder",
  "dialog.saveAs.directoryPlaceholder": "Leave empty to save beside the original",
  "dialog.saveAs.choose": "Choose\u2026",
  "dialog.saveAs.choosing": "Waiting for the host\u2026",
  "dialog.saveAs.confirm": "Save",
  "dialog.saveAs.download": "Download",
  "dialog.saveAs.overwrite": "\u201C{name}\u201D already exists in that folder. Replace it?",
  "dialog.saveAs.tooLarge": "The file is {size}; it may take a while to download.",
  "dialog.saveAs.downloadHint": "This host cannot write to disk from the browser, so the file is downloaded instead.",
  "dialog.saveAs.pickerUnavailable": "The host has no folder dialog, or you cancelled it. Type a folder path, or leave it empty to save beside the original.",
  "dialog.saveAs.pickerFailed": "The folder dialog failed: {message}",
  "dialog.saveAs.pickerTimeout": "The host folder dialog did not answer. Check whether it opened behind this window, or type a folder path instead.",
  "dialog.transfer.title.copyTo": "Copy To\u2026",
  "dialog.transfer.title.pasteFrom": "Paste Here",
  "dialog.transfer.body.copyTo": "Copy {count} item(s) to the folder below.",
  "dialog.transfer.body.copyToOne": "Copy \u201C{name}\u201D to the folder below.",
  "dialog.transfer.body.pasteFrom": "Paste {count} item(s) from the clipboard into this folder.",
  "dialog.transfer.body.pasteFromOne": "Paste \u201C{name}\u201D from the clipboard into this folder.",
  "dialog.transfer.source": "From",
  "dialog.transfer.destination": "To",
  "dialog.transfer.destinationPlaceholder": "Choose or type a destination folder",
  "dialog.transfer.choose": "Choose\u2026",
  "dialog.transfer.choosing": "Waiting for the host\u2026",
  "dialog.transfer.collision": "If an item with the same name exists",
  "dialog.transfer.collisionRename": "Keep both",
  "dialog.transfer.collisionOverwrite": "Replace",
  "dialog.transfer.collisionSkip": "Skip",
  "dialog.transfer.confirmCopy": "Copy",
  "dialog.transfer.confirmPaste": "Paste",
  "dialog.transfer.working": "Working\u2026",
  "dialog.transfer.selfNested": "The destination is inside the folder being copied, so it cannot contain itself. Choose another destination.",
  "dialog.transfer.destinationRequired": "Choose a destination folder, or type its path",
  "dialog.transfer.pickerUnavailable": "The host has no folder dialog, or you cancelled it. Type the destination path instead.",
  "dialog.transfer.pickerFailed": "The folder dialog failed: {message}",
  "dialog.transfer.pickerTimeout": "The host folder dialog did not answer. Check whether it opened behind this window, or type the destination path instead.",
  "dialog.cancel": "Cancel",
  "error.empty": "The name cannot be empty",
  "error.invalidCharacters": "The name contains characters that are not allowed",
  "error.tooLong": "The name is too long",
  "error.trailingDotOrSpace": "The name cannot end with a dot or a space",
  "error.reservedName": "That name is reserved by the operating system",
  "error.alreadyExists": "An entry with that name already exists",
  "error.permission": "Permission denied by the operating system",
  "error.notFound": "The file no longer exists",
  "error.notRegularFile": "Only regular files support this action",
  "error.notDirectory": "The destination is not a folder",
  "error.outsideWorkspace": "The path is outside this session\u2019s workspace",
  "error.tooLarge": "The file is too large",
  "error.unsupported": "Not supported on this host",
  "error.operationFailed": "The operation failed: {message}",
  "error.clipboardEmpty": "The clipboard holds no files to paste",
  "error.clipboardUnavailable": "This host has no usable system clipboard, so files cannot be copied to or pasted from it",
  "error.selfNested": "A folder cannot be copied into itself",
  "aria.atButton": "Add to conversation",
  "aria.menu": "File actions",
  "aria.treeMenu": "File actions for the workspace root"
};
var zh = {
  "menu.reveal": "\u5728\u6587\u4EF6\u8D44\u6E90\u7BA1\u7406\u5668\u4E2D\u663E\u793A",
  "menu.reveal.disabled": "\u5F53\u524D\u5BBF\u4E3B\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u7BA1\u7406\u5668",
  "menu.addToChat": "\u6DFB\u52A0\u5230\u5BF9\u8BDD",
  "menu.addToChat.disabled": "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u4F1A\u8BDD",
  "menu.openInTab": "\u5728\u65B0\u6807\u7B7E\u9875\u4E2D\u6253\u5F00",
  "menu.saveAs": "\u53E6\u5B58\u4E3A\u2026",
  "menu.copyPath": "\u590D\u5236\u8DEF\u5F84",
  "menu.copyAbsolutePath": "\u590D\u5236\u7EDD\u5BF9\u8DEF\u5F84",
  "menu.copyRelativePath": "\u590D\u5236\u76F8\u5BF9\u8DEF\u5F84",
  "menu.copyTo": "\u590D\u5236\u5230\u2026",
  "menu.copyFiles": "\u590D\u5236\u6587\u4EF6",
  "menu.pasteFrom": "\u7C98\u8D34\u5230\u6B64\u5904",
  "menu.pasteFrom.disabled": "\u526A\u8D34\u677F\u4E2D\u6CA1\u6709\u6587\u4EF6",
  "menu.clipboard.disabled": "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u7CFB\u7EDF\u526A\u8D34\u677F",
  "menu.rename": "\u91CD\u547D\u540D",
  "menu.delete": "\u5220\u9664",
  "menu.deleteDirectory": "\u5220\u9664\u6587\u4EF6\u5939",
  "menu.newFile": "\u65B0\u5EFA\u6587\u4EF6",
  "menu.newFolder": "\u65B0\u5EFA\u6587\u4EF6\u5939",
  "menu.update": "\u68C0\u67E5\u66F4\u65B0\u2026",
  "toast.pathCopied": "\u8DEF\u5F84\u5DF2\u590D\u5236",
  "toast.addedToChat": "\u5DF2\u6DFB\u52A0\u5230\u5BF9\u8BDD",
  "toast.renameSuccess": "\u5DF2\u91CD\u547D\u540D\u4E3A\u300C{name}\u300D",
  "toast.deleteTrashed": "\u5DF2\u79FB\u52A8\u5230\u56DE\u6536\u7AD9",
  "toast.deletePermanent": "\u5DF2\u6C38\u4E45\u5220\u9664",
  "toast.savedAs": "\u526F\u672C\u5DF2\u4FDD\u5B58\u5230 {path}",
  "toast.saveAsFailed": "\u53E6\u5B58\u4E3A\u5931\u8D25\uFF1A{message}",
  "toast.openFailed": "\u65E0\u6CD5\u6253\u5F00\u8BE5\u6587\u4EF6",
  "toast.revealFailed": "\u65E0\u6CD5\u5728\u6587\u4EF6\u7BA1\u7406\u5668\u4E2D\u663E\u793A",
  "toast.copyFailed": "\u65E0\u6CD5\u590D\u5236\u5230\u526A\u8D34\u677F",
  "toast.copiedOut": "\u5DF2\u5C06 {count} \u9879\u590D\u5236\u5230 {path}",
  "toast.copyOutFailed": "\u590D\u5236\u5931\u8D25\uFF1A{message}",
  "toast.copiedToClipboard": "\u5DF2\u590D\u5236\u6587\u4EF6\uFF0C\u53EF\u5728\u8D44\u6E90\u7BA1\u7406\u5668\u6216\u8BBF\u8FBE\u4E2D\u7C98\u8D34",
  "toast.clipboardUnavailable": "\u526A\u8D34\u677F\u4E0D\u53EF\u7528\uFF1A{message}",
  "toast.clipboardEmpty": "\u526A\u8D34\u677F\u4E2D\u6CA1\u6709\u6587\u4EF6",
  "toast.pastedIn": "\u5DF2\u5C06 {count} \u9879\u7C98\u8D34\u5230 {path}",
  "toast.pasteFailed": "\u7C98\u8D34\u5931\u8D25\uFF1A{message}",
  "toast.transferSkipped": "\u5DF2\u8DF3\u8FC7 {count} \u9879",
  "toast.transferNothing": "\u6CA1\u6709\u590D\u5236\u4EFB\u4F55\u9879",
  "toast.unavailable": "\u5F53\u524D\u5BBF\u4E3B\u4E0D\u652F\u6301\uFF1A{message}",
  "toast.created": "\u5DF2\u521B\u5EFA {name}",
  "toast.mentionFailed": "\u65E0\u6CD5\u63D2\u5165\u5F15\u7528\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u5BF9\u8BDD\u540E\u91CD\u8BD5",
  "toast.updateUpToDate": "dsh-file-extension {version} \u5DF2\u662F\u6700\u65B0\u7248\u672C",
  "toast.updateAvailable": "\u53D1\u73B0\u65B0\u7248\u672C {latest}\uFF08\u5F53\u524D {current}\uFF09",
  "toast.updateApplyFailed": "\u66F4\u65B0\u5931\u8D25\uFF1A{message}",
  "toast.updateFailed": "\u68C0\u67E5\u66F4\u65B0\u5931\u8D25\uFF1A{message}",
  "toast.updateStarted": "\u66F4\u65B0 dsh-file-extension \u4E2D\u2026",
  "toast.updateRestart": "\u66F4\u65B0\u5B8C\u6210\uFF0C\u8BF7\u91CD\u542F harness \u4EE5\u52A0\u8F7D\u65B0\u7248\u672C\u3002",
  "toast.updateApplied": "\u66F4\u65B0\u5DF2\u5B89\u88C5",
  "dialog.newFile.title": "\u65B0\u5EFA\u6587\u4EF6",
  "dialog.newFile.body": "\u5728\u300C{name}\u300D\u4E2D\u521B\u5EFA\u6587\u4EF6\u3002",
  "dialog.newFolder.title": "\u65B0\u5EFA\u6587\u4EF6\u5939",
  "dialog.newFolder.body": "\u5728\u300C{name}\u300D\u4E2D\u521B\u5EFA\u6587\u4EF6\u5939\u3002",
  "dialog.newEntry.label": "\u540D\u79F0",
  "dialog.newEntry.confirm": "\u521B\u5EFA",
  "dialog.update.title": "\u63D2\u4EF6\u66F4\u65B0",
  "dialog.update.current": "\u5F53\u524D\u7248\u672C",
  "dialog.update.latest": "\u6700\u65B0\u7248\u672C",
  "dialog.update.checking": "\u6B63\u5728\u67E5\u8BE2 GitHub\u2026",
  "dialog.update.upToDate": "\u5F53\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C\u3002",
  "dialog.update.available": "\u6709\u65B0\u7248\u672C\u53EF\u7528\u3002",
  "dialog.update.apply": "\u7ACB\u5373\u66F4\u65B0",
  "dialog.update.applying": "\u6B63\u5728\u66F4\u65B0\u2026",
  "dialog.update.manual": "\u5F53\u524D\u90E8\u7F72\u65E0\u6CD5\u5C31\u5730\u66F4\u65B0\uFF0C\u8BF7\u5728\u7EC8\u7AEF\u6267\u884C\u4EE5\u4E0B\u547D\u4EE4\u540E\u91CD\u542F harness\uFF1A",
  "dialog.update.manualUnusable": "\u5F53\u524D profile \u7531\u684C\u9762\u5E94\u7528\u6258\u7BA1\uFF0C\u65E0\u6CD5\u5728\u6B64\u6267\u884C\u8BE5\u547D\u4EE4\u3002\u8BF7\u5728\u5E94\u7528\u7684\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u66F4\u65B0\u3002",
  "dialog.update.restart": "\u66F4\u65B0\u5DF2\u5B89\u88C5\uFF0C\u8BF7\u91CD\u542F harness \u4EE5\u52A0\u8F7D\u65B0\u7248\u672C\u3002",
  "dialog.update.failed": "\u68C0\u67E5\u5931\u8D25\uFF1A{message}",
  "dialog.update.unresolved": "\u68C0\u67E5\u672A\u80FD\u5B8C\u6210\uFF0C\u56E0\u6B64\u65E0\u6CD5\u786E\u5B9A\u662F\u5426\u6709\u65B0\u7248\u672C\u3002\u8FD9\u4E0D\u4EE3\u8868\u5F53\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C\u3002",
  "dialog.update.recheck": "\u91CD\u65B0\u68C0\u67E5",
  "dialog.delete.title": "\u5220\u9664\u300C{name}\u300D\uFF1F",
  "dialog.delete.body": "\u8BE5\u6587\u4EF6\u5C06\u88AB\u79FB\u52A8\u5230\u56DE\u6536\u7AD9\uFF0C\u53EF\u4EE5\u4ECE\u56DE\u6536\u7AD9\u6062\u590D\u3002",
  "dialog.delete.bodyDirectory": "\u8BE5\u6587\u4EF6\u5939\u53CA\u5176\u5168\u90E8\u5185\u5BB9\u5C06\u88AB\u79FB\u52A8\u5230\u56DE\u6536\u7AD9\uFF0C\u53EF\u4EE5\u4ECE\u56DE\u6536\u7AD9\u6062\u590D\u3002",
  "dialog.delete.bodyPermanent": "\u8BE5\u64CD\u4F5C\u5C06\u6C38\u4E45\u5220\u9664\uFF0C\u4E0D\u53EF\u6062\u590D\u3002",
  "dialog.delete.bodyPermanentDirectory": "\u8BE5\u64CD\u4F5C\u5C06\u6C38\u4E45\u5220\u9664\u8BE5\u6587\u4EF6\u5939\u53CA\u5176\u5168\u90E8\u5185\u5BB9\uFF0C\u4E0D\u53EF\u6062\u590D\u3002",
  "dialog.delete.confirm": "\u5220\u9664",
  "dialog.delete.confirmPermanent": "\u6C38\u4E45\u5220\u9664",
  "dialog.rename.title": "\u91CD\u547D\u540D",
  "dialog.rename.label": "\u65B0\u540D\u79F0",
  "dialog.rename.confirm": "\u91CD\u547D\u540D",
  "dialog.saveAs.title": "\u53E6\u5B58\u4E3A\u526F\u672C",
  "dialog.saveAs.name": "\u6587\u4EF6\u540D",
  "dialog.saveAs.directory": "\u76EE\u6807\u6587\u4EF6\u5939",
  "dialog.saveAs.directoryPlaceholder": "\u7559\u7A7A\u5219\u4FDD\u5B58\u5728\u539F\u6587\u4EF6\u65C1\u8FB9",
  "dialog.saveAs.choose": "\u9009\u62E9\u2026",
  "dialog.saveAs.choosing": "\u7B49\u5F85\u5BBF\u4E3B\u54CD\u5E94\u2026",
  "dialog.saveAs.confirm": "\u4FDD\u5B58",
  "dialog.saveAs.download": "\u4E0B\u8F7D",
  "dialog.saveAs.overwrite": "\u8BE5\u6587\u4EF6\u5939\u4E2D\u5DF2\u5B58\u5728\u300C{name}\u300D\uFF0C\u662F\u5426\u8986\u76D6\uFF1F",
  "dialog.saveAs.tooLarge": "\u6587\u4EF6\u5927\u5C0F\u4E3A {size}\uFF0C\u4E0B\u8F7D\u53EF\u80FD\u9700\u8981\u4E00\u4E9B\u65F6\u95F4\u3002",
  "dialog.saveAs.downloadHint": "\u5F53\u524D\u5BBF\u4E3B\u65E0\u6CD5\u4ECE\u6D4F\u89C8\u5668\u5199\u76D8\uFF0C\u5C06\u6539\u4E3A\u6D4F\u89C8\u5668\u4E0B\u8F7D\u3002",
  "dialog.saveAs.pickerUnavailable": "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\uFF0C\u6216\u4F60\u53D6\u6D88\u4E86\u5B83\u3002\u53EF\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84\uFF0C\u7559\u7A7A\u5219\u4FDD\u5B58\u5728\u539F\u6587\u4EF6\u65C1\u8FB9\u3002",
  "dialog.saveAs.pickerFailed": "\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\u51FA\u9519\uFF1A{message}",
  "dialog.saveAs.pickerTimeout": "\u5BBF\u4E3B\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\u6CA1\u6709\u54CD\u5E94\u3002\u8BF7\u786E\u8BA4\u5B83\u662F\u5426\u88AB\u7A97\u53E3\u906E\u6321\uFF0C\u6216\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84\u3002",
  "dialog.transfer.title.copyTo": "\u590D\u5236\u5230",
  "dialog.transfer.title.pasteFrom": "\u7C98\u8D34\u5230\u6B64\u5904",
  "dialog.transfer.body.copyTo": "\u5C06 {count} \u9879\u590D\u5236\u5230\u4E0B\u9762\u7684\u6587\u4EF6\u5939\u3002",
  "dialog.transfer.body.copyToOne": "\u5C06\u300C{name}\u300D\u590D\u5236\u5230\u4E0B\u9762\u7684\u6587\u4EF6\u5939\u3002",
  "dialog.transfer.body.pasteFrom": "\u5C06\u526A\u8D34\u677F\u4E2D\u7684 {count} \u9879\u7C98\u8D34\u5230\u6B64\u6587\u4EF6\u5939\u3002",
  "dialog.transfer.body.pasteFromOne": "\u5C06\u526A\u8D34\u677F\u4E2D\u7684\u300C{name}\u300D\u7C98\u8D34\u5230\u6B64\u6587\u4EF6\u5939\u3002",
  "dialog.transfer.source": "\u6765\u6E90",
  "dialog.transfer.destination": "\u76EE\u6807",
  "dialog.transfer.destinationPlaceholder": "\u9009\u62E9\u6216\u8F93\u5165\u76EE\u6807\u6587\u4EF6\u5939",
  "dialog.transfer.choose": "\u9009\u62E9\u2026",
  "dialog.transfer.choosing": "\u7B49\u5F85\u5BBF\u4E3B\u54CD\u5E94\u2026",
  "dialog.transfer.collision": "\u5982\u679C\u76EE\u6807\u4E2D\u5DF2\u6709\u540C\u540D\u9879",
  "dialog.transfer.collisionRename": "\u4FDD\u7559\u4E24\u8005",
  "dialog.transfer.collisionOverwrite": "\u8986\u76D6",
  "dialog.transfer.collisionSkip": "\u8DF3\u8FC7",
  "dialog.transfer.confirmCopy": "\u590D\u5236",
  "dialog.transfer.confirmPaste": "\u7C98\u8D34",
  "dialog.transfer.working": "\u6B63\u5728\u5904\u7406\u2026",
  "dialog.transfer.selfNested": "\u76EE\u6807\u6587\u4EF6\u5939\u4F4D\u4E8E\u88AB\u590D\u5236\u7684\u6587\u4EF6\u5939\u5185\u90E8\uFF0C\u65E0\u6CD5\u5305\u542B\u81EA\u8EAB\u3002\u8BF7\u9009\u62E9\u5176\u4ED6\u76EE\u6807\u3002",
  "dialog.transfer.destinationRequired": "\u8BF7\u9009\u62E9\u76EE\u6807\u6587\u4EF6\u5939\uFF0C\u6216\u76F4\u63A5\u8F93\u5165\u5176\u8DEF\u5F84",
  "dialog.transfer.pickerUnavailable": "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\uFF0C\u6216\u4F60\u53D6\u6D88\u4E86\u5B83\u3002\u8BF7\u76F4\u63A5\u8F93\u5165\u76EE\u6807\u8DEF\u5F84\u3002",
  "dialog.transfer.pickerFailed": "\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\u51FA\u9519\uFF1A{message}",
  "dialog.transfer.pickerTimeout": "\u5BBF\u4E3B\u6587\u4EF6\u5939\u5BF9\u8BDD\u6846\u6CA1\u6709\u54CD\u5E94\u3002\u8BF7\u786E\u8BA4\u5B83\u662F\u5426\u88AB\u7A97\u53E3\u906E\u6321\uFF0C\u6216\u76F4\u63A5\u8F93\u5165\u76EE\u6807\u8DEF\u5F84\u3002",
  "dialog.cancel": "\u53D6\u6D88",
  "error.empty": "\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A",
  "error.invalidCharacters": "\u540D\u79F0\u5305\u542B\u4E0D\u5141\u8BB8\u7684\u5B57\u7B26",
  "error.tooLong": "\u540D\u79F0\u8FC7\u957F",
  "error.trailingDotOrSpace": "\u540D\u79F0\u4E0D\u80FD\u4EE5\u70B9\u6216\u7A7A\u683C\u7ED3\u5C3E",
  "error.reservedName": "\u8BE5\u540D\u79F0\u88AB\u64CD\u4F5C\u7CFB\u7EDF\u4FDD\u7559",
  "error.alreadyExists": "\u5DF2\u5B58\u5728\u540C\u540D\u6587\u4EF6",
  "error.permission": "\u64CD\u4F5C\u7CFB\u7EDF\u62D2\u7EDD\u4E86\u8BE5\u64CD\u4F5C\uFF08\u6743\u9650\u4E0D\u8DB3\uFF09",
  "error.notFound": "\u6587\u4EF6\u5DF2\u4E0D\u5B58\u5728",
  "error.notRegularFile": "\u4EC5\u666E\u901A\u6587\u4EF6\u652F\u6301\u8BE5\u64CD\u4F5C",
  "error.notDirectory": "\u76EE\u6807\u4E0D\u662F\u6587\u4EF6\u5939",
  "error.outsideWorkspace": "\u8DEF\u5F84\u8D85\u51FA\u4E86\u5F53\u524D\u4F1A\u8BDD\u7684\u5DE5\u4F5C\u533A",
  "error.tooLarge": "\u6587\u4EF6\u8FC7\u5927",
  "error.unsupported": "\u5F53\u524D\u5BBF\u4E3B\u4E0D\u652F\u6301\u8BE5\u64CD\u4F5C",
  "error.operationFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{message}",
  "error.clipboardEmpty": "\u526A\u8D34\u677F\u4E2D\u6CA1\u6709\u53EF\u7C98\u8D34\u7684\u6587\u4EF6",
  "error.clipboardUnavailable": "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u7CFB\u7EDF\u526A\u8D34\u677F\uFF0C\u65E0\u6CD5\u4E0E\u5B83\u590D\u5236\u6216\u7C98\u8D34\u6587\u4EF6",
  "error.selfNested": "\u4E0D\u80FD\u628A\u6587\u4EF6\u5939\u590D\u5236\u5230\u5B83\u81EA\u5DF1\u5185\u90E8",
  "aria.atButton": "\u6DFB\u52A0\u5230\u5BF9\u8BDD",
  "aria.menu": "\u6587\u4EF6\u64CD\u4F5C",
  "aria.treeMenu": "\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55\u7684\u6587\u4EF6\u64CD\u4F5C"
};

// src/client/overlay.jsx
var import_react3 = require("react");
var import_jsx_runtime4 = require("react/jsx-runtime");

// src/client/menu.jsx
var import_react = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");

// src/client/icons.jsx
var import_jsx_runtime = require("react/jsx-runtime");
function Icon({ children, ...extra }) {
  return (0, import_jsx_runtime.jsx)("svg", {
    viewBox: "0 0 16 16",
    width: 16,
    height: 16,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: false,
    ...extra,
    children
  });
}
function IconReveal() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M1.8 4.2a1 1 0 0 1 1-1h3.1l1.3 1.6h6a1 1 0 0 1 1 1v1.4" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M1.8 4.2v7.6a1 1 0 0 0 1 1h5" }),
      (0, import_jsx_runtime.jsx)("circle", { key: "c", cx: 11.1, cy: 10.6, r: 2.3 }),
      (0, import_jsx_runtime.jsx)("path", { key: "d", d: "m12.9 12.4 1.5 1.5" })
    ]
  });
}
function IconAt() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("circle", { key: "a", cx: 8, cy: 8, r: 3 }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M11 8v1.2a1.9 1.9 0 0 0 3.8 0V8a6.8 6.8 0 1 0-2.6 5.4" })
    ]
  });
}
var ICON_AT_HTML = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="3"></circle><path d="M11 8v1.2a1.9 1.9 0 0 0 3.8 0V8a6.8 6.8 0 1 0-2.6 5.4"></path></svg>';
function IconNewTab() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M13.2 9v3.4a1 1 0 0 1-1 1H3.4a1 1 0 0 1-1-1V3.6a1 1 0 0 1 1-1H7" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M9.6 2.2h4.2v4.2" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M13.4 2.6 7.6 8.4" })
    ]
  });
}
function IconSaveAs() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M8 2.2v6.4" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "m5.4 6.2 2.6 2.6 2.6-2.6" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M2.6 10.4v2a1.4 1.4 0 0 0 1.4 1.4h8a1.4 1.4 0 0 0 1.4-1.4v-2" })
    ]
  });
}
function IconCopy() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("rect", { key: "a", x: 5.6, y: 5.6, width: 8.2, height: 8.2, rx: 1.4 }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M10.4 5.6V3.6a1.4 1.4 0 0 0-1.4-1.4H3.6a1.4 1.4 0 0 0-1.4 1.4v5.4a1.4 1.4 0 0 0 1.4 1.4h2" })
    ]
  });
}
function IconCopyTo() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M1.9 4.4a1 1 0 0 1 1-1h2.9l1.3 1.6h3.2" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M1.9 4.4v6.4a1 1 0 0 0 1 1h4.4" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M8.6 8.8h4.6" }),
      (0, import_jsx_runtime.jsx)("path", { key: "d", d: "m11.2 6.8 2 2-2 2" }),
      (0, import_jsx_runtime.jsx)("path", { key: "e", d: "M13.9 4.1h-2.2" })
    ]
  });
}
function IconCopyFiles() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M5.4 3.4h5.2v8.2H5.4z", rx: 1 }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M3.2 5.6v8.2a1 1 0 0 0 1 1h5.2" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M6.9 2.4h2.2v1.2H6.9z" })
    ]
  });
}
function IconPaste() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M5.5 2.6h5a1 1 0 0 1 1 1v8.8a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V3.6a1 1 0 0 1 1-1z" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M6.6 1.6h2.8v1.8H6.6z" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M6.3 8.4h3.4M8 6.7v3.2" })
    ]
  });
}
function IconRename() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M10.9 2.5a1.6 1.6 0 0 1 2.3 2.3L5.7 12.3l-3 .8.8-3z" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "m9.6 3.8 2.3 2.3" })
    ]
  });
}
function IconTrash() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M2.6 4.2h10.8" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M6.2 4.2V2.9a1 1 0 0 1 1-1h1.6a1 1 0 0 1 1 1v1.3" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M3.9 4.2v8.5a1 1 0 0 0 1 1h6.2a1 1 0 0 0 1-1V4.2" }),
      (0, import_jsx_runtime.jsx)("path", { key: "d", d: "M6.6 7v4M9.4 7v4" })
    ]
  });
}
function IconFolder() {
  return Icon({
    children: (0, import_jsx_runtime.jsx)("path", {
      d: "M1.9 4.3a1 1 0 0 1 1-1h2.9l1.3 1.6h6a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1H2.9a1 1 0 0 1-1-1z"
    })
  });
}
function IconNewFile() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M9.2 2.2H4.6a1.4 1.4 0 0 0-1.4 1.4v8.8a1.4 1.4 0 0 0 1.4 1.4h6.8a1.4 1.4 0 0 0 1.4-1.4V5.6z" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M9.2 2.2v3.4h3.6" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M8 8.6v3.2M6.4 10.2h3.2" })
    ]
  });
}
function IconNewFolder() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M1.9 4.4a1 1 0 0 1 1-1h2.9l1.3 1.6h6a1 1 0 0 1 1 1v6.4a1 1 0 0 1-1 1H2.9a1 1 0 0 1-1-1z" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "M8 6.6v4M6 8.6h4" })
    ]
  });
}
function IconUpdate() {
  return Icon({
    children: [
      (0, import_jsx_runtime.jsx)("path", { key: "a", d: "M8 1.8v7.4" }),
      (0, import_jsx_runtime.jsx)("path", { key: "b", d: "m5.2 6.6 2.8 2.8 2.8-2.8" }),
      (0, import_jsx_runtime.jsx)("path", { key: "c", d: "M3.2 11.6v1.2a1.4 1.4 0 0 0 1.4 1.4h6.8a1.4 1.4 0 0 0 1.4-1.4v-1.2" })
    ]
  });
}

// src/client/menu.jsx
var VIEWPORT_MARGIN = 8;
function clampToViewport(anchor, size) {
  const maxLeft = window.innerWidth - size.width - VIEWPORT_MARGIN;
  const maxTop = window.innerHeight - size.height - VIEWPORT_MARGIN;
  return {
    left: Math.max(VIEWPORT_MARGIN, Math.min(anchor.x, maxLeft)),
    top: Math.max(VIEWPORT_MARGIN, Math.min(anchor.y, maxTop))
  };
}
function ContextMenu({ anchor, items, onActivate, onClose, t }) {
  const ref = (0, import_react.useRef)(null);
  const [position, setPosition] = (0, import_react.useState)({ left: anchor.x, top: anchor.y });
  const [activeIndex, setActiveIndex] = (0, import_react.useState)(-1);
  const navigable = items.map((item, index) => item.disabled === true || item.kind === "separator" ? -1 : index).filter((index) => index >= 0);
  (0, import_react.useLayoutEffect)(() => {
    const element = ref.current;
    if (element === null) return;
    const rect = element.getBoundingClientRect();
    setPosition(clampToViewport(anchor, { width: rect.width, height: rect.height }));
  }, [anchor]);
  (0, import_react.useEffect)(() => {
    const element = ref.current;
    element?.focus();
    const onPointerDown = (event) => {
      if (element !== null && event.target instanceof Node && element.contains(event.target)) return;
      onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (navigable.length === 0) return;
        const current = navigable.indexOf(activeIndex);
        const step = event.key === "ArrowDown" ? 1 : -1;
        const next = current < 0 ? step > 0 ? navigable[0] : navigable[navigable.length - 1] : navigable[(current + step + navigable.length) % navigable.length];
        setActiveIndex(next);
        return;
      }
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        if (navigable.length === 0) return;
        setActiveIndex(event.key === "Home" ? navigable[0] : navigable[navigable.length - 1]);
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        if (activeIndex < 0) return;
        event.preventDefault();
        const item = items[activeIndex];
        if (item !== void 0 && item.disabled !== true) onActivate(item);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [activeIndex, items, navigable, onActivate, onClose]);
  const rows = items.map((item, index) => {
    if (item.kind === "separator") {
      return (0, import_jsx_runtime2.jsx)("div", { key: `sep-${String(index)}`, className: "dfx-menu-separator", role: "separator" });
    }
    const disabled = item.disabled === true;
    const Icon2 = item.icon;
    return (0, import_jsx_runtime2.jsx)("button", {
      key: item.id,
      type: "button",
      role: "menuitem",
      className: "dfx-menu-item",
      // A stable hook for tests and for any future automation: menu labels are
      // localized, so matching on text is not a reliable way to address a row.
      // `data-dfx-update` is carried by the one row that starts an update check.
      "data-dfx-action": item.id,
      ...item.id === "update" ? { "data-dfx-update": "true" } : {},
      "data-active": activeIndex === index ? "true" : "false",
      "data-danger": item.danger === true ? "true" : void 0,
      "aria-disabled": disabled ? "true" : void 0,
      title: item.hint ?? void 0,
      onMouseEnter: () => setActiveIndex(disabled ? -1 : index),
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled) return;
        onActivate(item);
      },
      children: [
        (0, import_jsx_runtime2.jsx)("span", { key: "icon", className: "dfx-menu-icon", children: (0, import_jsx_runtime2.jsx)(Icon2, {}) }),
        (0, import_jsx_runtime2.jsx)("span", { key: "label", className: "dfx-menu-label", children: item.label }),
        item.shortcut === void 0 ? null : (0, import_jsx_runtime2.jsx)("span", { key: "shortcut", className: "dfx-menu-shortcut", children: item.shortcut })
      ]
    });
  });
  return (0, import_jsx_runtime2.jsx)("div", {
    ref,
    className: "dfx-menu",
    role: "menu",
    tabIndex: -1,
    "aria-label": t("aria.menu"),
    style: { left: `${String(position.left)}px`, top: `${String(position.top)}px` },
    onContextMenu: (event) => event.preventDefault(),
    children: rows
  });
}
function menuItemsFor({
  kind,
  canReveal,
  canAddToChat,
  canUpdate = false,
  clipboardHasFiles = false,
  clipboardSupported = false
}) {
  const isRoot = kind === "root";
  const isDirectory = kind === "directory";
  const pasteHintKey = clipboardSupported ? "menu.pasteFrom.disabled" : "menu.clipboard.disabled";
  const items = [];
  if (isRoot) {
    items.push({
      id: "newFile",
      icon: IconNewFile,
      labelKey: "menu.newFile",
      action: "newFile"
    });
    items.push({
      id: "newFolder",
      icon: IconNewFolder,
      labelKey: "menu.newFolder",
      action: "newFolder"
    });
    items.push({ kind: "separator" });
    items.push({
      id: "pasteFrom",
      icon: IconPaste,
      labelKey: "menu.pasteFrom",
      hintKey: pasteHintKey,
      disabled: !clipboardSupported || !clipboardHasFiles,
      action: "pasteFrom"
    });
  } else {
    items.push({
      id: "reveal",
      icon: IconReveal,
      labelKey: "menu.reveal",
      hintKey: "menu.reveal.disabled",
      disabled: !canReveal,
      action: "reveal"
    });
    if (isDirectory) {
      items.push({
        id: "newFile",
        icon: IconNewFile,
        labelKey: "menu.newFile",
        action: "newFile"
      });
      items.push({
        id: "newFolder",
        icon: IconNewFolder,
        labelKey: "menu.newFolder",
        action: "newFolder"
      });
    } else {
      items.push({
        id: "addToChat",
        icon: IconAt,
        labelKey: "menu.addToChat",
        hintKey: "menu.addToChat.disabled",
        disabled: !canAddToChat,
        action: "addToChat"
      });
      items.push({
        id: "openInTab",
        icon: IconNewTab,
        labelKey: "menu.openInTab",
        action: "openInTab"
      });
      items.push({
        id: "saveAs",
        icon: IconSaveAs,
        labelKey: "menu.saveAs",
        action: "saveAs"
      });
    }
    items.push({ kind: "separator" });
    items.push({
      id: "copyTo",
      icon: IconCopyTo,
      labelKey: "menu.copyTo",
      action: "copyTo"
    });
    items.push({
      id: "copyFiles",
      icon: IconCopyFiles,
      labelKey: "menu.copyFiles",
      hintKey: "menu.clipboard.disabled",
      disabled: !clipboardSupported,
      action: "copyFiles"
    });
    if (isDirectory) {
      items.push({
        id: "pasteFrom",
        icon: IconPaste,
        labelKey: "menu.pasteFrom",
        hintKey: pasteHintKey,
        disabled: !clipboardSupported || !clipboardHasFiles,
        action: "pasteFrom"
      });
    }
    items.push({ kind: "separator" });
    items.push({
      id: "copyAbsolutePath",
      icon: IconCopy,
      labelKey: "menu.copyAbsolutePath",
      action: "copyAbsolutePath"
    });
    items.push({
      id: "copyRelativePath",
      icon: IconCopy,
      labelKey: "menu.copyRelativePath",
      action: "copyRelativePath"
    });
    items.push({ kind: "separator" });
    items.push({
      id: "rename",
      icon: IconRename,
      labelKey: "menu.rename",
      action: "rename"
    });
    items.push({
      id: "delete",
      icon: isDirectory ? IconFolder : IconTrash,
      labelKey: isDirectory ? "menu.deleteDirectory" : "menu.delete",
      action: "delete",
      danger: true
    });
  }
  if (canUpdate) {
    items.push({ kind: "separator" });
    items.push({
      id: "update",
      icon: IconUpdate,
      labelKey: "menu.update",
      action: "update"
    });
  }
  return items;
}

// src/client/dialogs.jsx
var import_react2 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function useDialogBehavior(ref, onCancel) {
  const onCancelRef = (0, import_react2.useRef)(onCancel);
  onCancelRef.current = onCancel;
  (0, import_react2.useEffect)(() => {
    const element = ref.current;
    if (element === null) return;
    const previouslyFocused = document.activeElement;
    const focusable = () => [...element.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )].filter((node) => node instanceof HTMLElement);
    const first = element.querySelector("input:not(:disabled)");
    if (first instanceof HTMLElement) {
      first.focus();
    } else {
      const candidates = focusable();
      const primary = element.querySelector('[data-primary="true"], [data-danger="true"]');
      const target = primary instanceof HTMLElement ? primary : candidates[0];
      target?.focus();
    }
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const candidates = focusable();
      if (candidates.length === 0) return;
      const firstNode = candidates[0];
      const lastNode = candidates[candidates.length - 1];
      if (event.shiftKey && document.activeElement === firstNode) {
        event.preventDefault();
        lastNode.focus();
      } else if (!event.shiftKey && document.activeElement === lastNode) {
        event.preventDefault();
        firstNode.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [ref]);
}
function Dialog({ title, children, actions, extraClass, onCancel }) {
  const ref = (0, import_react2.useRef)(null);
  useDialogBehavior(ref, onCancel);
  return (0, import_jsx_runtime3.jsx)("div", {
    className: "dfx-dialog-backdrop",
    onPointerDown: (event) => {
      if (event.target === event.currentTarget) onCancel();
    },
    children: (0, import_jsx_runtime3.jsx)("div", {
      ref,
      className: extraClass === void 0 ? "dfx-dialog" : `dfx-dialog ${extraClass}`,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": title,
      onContextMenu: (event) => event.preventDefault(),
      children: [
        (0, import_jsx_runtime3.jsx)("h2", { key: "title", className: "dfx-dialog-title", children: title }),
        ...children,
        (0, import_jsx_runtime3.jsx)("div", { key: "actions", className: "dfx-dialog-actions", children: actions })
      ]
    })
  });
}
function DeleteDialog({ entry, permanent, busy, onConfirm, onCancel, t }) {
  const isDirectory = entry.kind === "directory";
  const bodyKey = permanent ? isDirectory ? "dialog.delete.bodyPermanentDirectory" : "dialog.delete.bodyPermanent" : isDirectory ? "dialog.delete.bodyDirectory" : "dialog.delete.body";
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t("dialog.delete.title", { name: entry.name }),
    onCancel,
    children: [
      (0, import_jsx_runtime3.jsx)("p", {
        key: "body",
        className: "dfx-dialog-body",
        "data-danger": permanent ? "true" : void 0,
        children: t(bodyKey)
      }),
      (0, import_jsx_runtime3.jsx)("code", { key: "path", className: "dfx-dialog-path", children: entry.path })
    ],
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "confirm",
        type: "button",
        className: "dfx-button",
        "data-danger": "true",
        "data-primary": permanent ? void 0 : "true",
        disabled: busy,
        onClick: () => onConfirm(permanent),
        children: permanent ? t("dialog.delete.confirmPermanent") : t("dialog.delete.confirm")
      })
    ]
  });
}
function NewEntryDialog({ kind, entry, error, busy, onConfirm, onCancel, t }) {
  const [name, setName] = (0, import_react2.useState)(kind === "file" ? "untitled.txt" : "new-folder");
  const isFile = kind === "file";
  const submit = (0, import_react2.useCallback)(() => {
    const trimmed = name.trim();
    if (trimmed === "") return;
    onConfirm(trimmed);
  }, [name, onConfirm]);
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t(isFile ? "dialog.newFile.title" : "dialog.newFolder.title"),
    onCancel,
    children: [
      (0, import_jsx_runtime3.jsx)("p", {
        key: "body",
        className: "dfx-dialog-body",
        children: t(isFile ? "dialog.newFile.body" : "dialog.newFolder.body", { name: entry.name })
      }),
      (0, import_jsx_runtime3.jsx)("div", {
        key: "field",
        className: "dfx-dialog-field",
        children: [
          (0, import_jsx_runtime3.jsx)("label", { key: "label", className: "dfx-dialog-label", children: t("dialog.newEntry.label") }),
          (0, import_jsx_runtime3.jsx)("input", {
            key: "input",
            className: "dfx-input",
            value: name,
            disabled: busy,
            "data-dfx-new-entry": isFile ? "file" : "folder",
            "aria-label": t("dialog.newEntry.label"),
            "data-invalid": error === null ? void 0 : "true",
            onChange: (event) => setName(event.target.value),
            onKeyDown: (event) => {
              if (event.isComposing || event.keyCode === 229) return;
              if (event.key !== "Enter") return;
              event.preventDefault();
              submit();
            }
          })
        ]
      }),
      (0, import_jsx_runtime3.jsx)("div", { key: "hint", className: "dfx-dialog-hint", children: error ?? "" })
    ],
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "confirm",
        type: "button",
        className: "dfx-button",
        "data-primary": "true",
        disabled: busy || name.trim() === "",
        onClick: submit,
        children: t("dialog.newEntry.confirm")
      })
    ]
  });
}
function UpdateDialog({ stage, info, message, busy, onApply, onRecheck, onCancel, t }) {
  const current = info?.current ?? "\u2014";
  const latest = info?.latest ?? "\u2014";
  const body = [];
  body.push((0, import_jsx_runtime3.jsx)("div", {
    key: "versions",
    className: "dfx-update-versions",
    "data-dfx-update-state": stage,
    children: [
      (0, import_jsx_runtime3.jsx)("div", {
        key: "current",
        className: "dfx-update-row",
        children: [
          (0, import_jsx_runtime3.jsx)("span", { key: "k", className: "dfx-dialog-label", children: t("dialog.update.current") }),
          (0, import_jsx_runtime3.jsx)("code", { key: "v", className: "dfx-update-version", "data-dfx-update-current": "true", children: current })
        ]
      }),
      (0, import_jsx_runtime3.jsx)("div", {
        key: "latest",
        className: "dfx-update-row",
        children: [
          (0, import_jsx_runtime3.jsx)("span", { key: "k", className: "dfx-dialog-label", children: t("dialog.update.latest") }),
          (0, import_jsx_runtime3.jsx)("code", { key: "v", className: "dfx-update-version", "data-dfx-update-latest": "true", children: latest })
        ]
      })
    ]
  }));
  if (stage === "checking") {
    body.push((0, import_jsx_runtime3.jsx)("p", { key: "state", className: "dfx-dialog-body", children: t("dialog.update.checking") }));
  } else if (stage === "error") {
    body.push((0, import_jsx_runtime3.jsx)("p", {
      key: "state",
      className: "dfx-dialog-body",
      "data-danger": "true",
      children: t("dialog.update.failed", { message: message ?? "" })
    }));
  } else if (stage === "manual") {
    body.push((0, import_jsx_runtime3.jsx)("p", {
      key: "state",
      className: "dfx-dialog-body",
      // A refusal carries its own reason; showing that is more useful than the
      // generic sentence, and it is what makes the outcome verifiable.
      children: info?.output !== void 0 && info.output !== null && info.output !== "" ? String(info.output) : t("dialog.update.manual")
    }));
    body.push((0, import_jsx_runtime3.jsx)("code", {
      key: "command",
      className: "dfx-dialog-path",
      "data-dfx-update-command": "true",
      children: info?.manualCommand ?? ""
    }));
    if (info?.manualCommandUsable === false) {
      body.push((0, import_jsx_runtime3.jsx)("p", {
        key: "unusable",
        className: "dfx-dialog-body",
        children: t("dialog.update.manualUnusable")
      }));
    }
  } else if (stage === "done") {
    body.push((0, import_jsx_runtime3.jsx)("p", {
      key: "state",
      className: "dfx-dialog-body",
      children: info?.restartRequired === true ? t("dialog.update.restart") : t("dialog.update.available")
    }));
  } else if (info?.hasUpdate === true) {
    body.push((0, import_jsx_runtime3.jsx)("p", { key: "state", className: "dfx-dialog-body", children: t("dialog.update.available") }));
  } else if (info?.hasUpdate === null || info?.checked === false) {
    body.push((0, import_jsx_runtime3.jsx)("p", {
      key: "state",
      className: "dfx-dialog-body",
      "data-danger": "true",
      "data-dfx-update-unresolved": "true",
      children: t("dialog.update.unresolved")
    }));
    if (typeof info?.note === "string" && info.note !== "") {
      body.push((0, import_jsx_runtime3.jsx)("p", { key: "unresolvedNote", className: "dfx-dialog-body", children: info.note }));
    }
  } else if (info?.upToDate === true || info?.hasUpdate === false) {
    body.push((0, import_jsx_runtime3.jsx)("p", { key: "state", className: "dfx-dialog-body", children: t("dialog.update.upToDate") }));
  }
  const canApply = stage === "ready" && info?.hasUpdate === true;
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t("dialog.update.title"),
    extraClass: "dfx-dialog-wide",
    onCancel,
    children: body,
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "recheck",
        type: "button",
        className: "dfx-button",
        disabled: busy || stage === "checking" || stage === "applying",
        "data-dfx-update-recheck": "true",
        onClick: onRecheck,
        children: t("dialog.update.recheck")
      }),
      stage === "ready" || stage === "applying" ? (0, import_jsx_runtime3.jsx)("button", {
        key: "apply",
        type: "button",
        className: "dfx-button",
        "data-primary": "true",
        "data-dfx-update-apply": "true",
        disabled: busy || !canApply,
        onClick: onApply,
        children: stage === "applying" ? t("dialog.update.applying") : t("dialog.update.apply")
      }) : null
    ]
  });
}
function SaveAsDialog({ entry, canWrite, busy, pickDirectory, onConfirm, onCancel, t }) {
  const [name, setName] = (0, import_react2.useState)(entry.name);
  const [directory, setDirectory] = (0, import_react2.useState)(entry.suggestedDirectory ?? "");
  const [error, setError] = (0, import_react2.useState)(null);
  const [picking, setPicking] = (0, import_react2.useState)(false);
  const pickTimeout = (0, import_react2.useRef)(null);
  const choose = (0, import_react2.useCallback)(async () => {
    setPicking(true);
    setError(null);
    const outcome = await Promise.race([
      Promise.resolve().then(() => pickDirectory(entry.name)).then((value) => ({ kind: "picked", value })).catch((thrown) => ({ kind: "failed", message: String(thrown?.message ?? thrown) })),
      new Promise((resolve) => {
        pickTimeout.current = setTimeout(() => resolve({ kind: "timeout" }), 3e4);
      })
    ]);
    if (pickTimeout.current !== null) {
      clearTimeout(pickTimeout.current);
      pickTimeout.current = null;
    }
    setPicking(false);
    if (outcome.kind === "picked" && typeof outcome.value === "string" && outcome.value !== "") {
      setDirectory(outcome.value);
      return;
    }
    if (outcome.kind === "timeout") {
      setError(t("dialog.saveAs.pickerTimeout"));
      return;
    }
    if (outcome.kind === "failed") {
      setError(t("dialog.saveAs.pickerFailed", { message: outcome.message }));
      return;
    }
    setError(t("dialog.saveAs.pickerUnavailable"));
  }, [entry.name, pickDirectory, t]);
  (0, import_react2.useEffect)(() => () => {
    if (pickTimeout.current !== null) clearTimeout(pickTimeout.current);
  }, []);
  const submit = (0, import_react2.useCallback)(() => {
    const trimmed = name.trim();
    if (trimmed === "") {
      setError(t("error.empty"));
      return;
    }
    const target = directory.trim() === "" ? null : directory.trim();
    setError(null);
    onConfirm(trimmed, target);
  }, [directory, name, onConfirm, t]);
  const oversized = typeof entry.bytes === "number" && entry.bytes > 32 * 1024 * 1024;
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t("dialog.saveAs.title"),
    onCancel,
    children: [
      (0, import_jsx_runtime3.jsx)("div", {
        key: "name",
        className: "dfx-dialog-field",
        children: [
          (0, import_jsx_runtime3.jsx)("label", { key: "label", className: "dfx-dialog-label", children: t("dialog.saveAs.name") }),
          (0, import_jsx_runtime3.jsx)("input", {
            key: "input",
            className: "dfx-input",
            value: name,
            "data-invalid": error === null ? void 0 : "true",
            disabled: busy,
            onChange: (event) => {
              setName(event.target.value);
              setError(null);
            },
            onKeyDown: (event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                submit();
              }
            }
          })
        ]
      }),
      canWrite ? (0, import_jsx_runtime3.jsx)("div", {
        key: "directory",
        className: "dfx-dialog-field",
        children: [
          (0, import_jsx_runtime3.jsx)("label", { key: "label", className: "dfx-dialog-label", children: t("dialog.saveAs.directory") }),
          (0, import_jsx_runtime3.jsx)("div", {
            key: "row",
            className: "dfx-dialog-row",
            children: [
              // The destination is a real editable field, not a read-only
              // mirror: typing a path always works, so the dialog remains
              // usable even when the host's directory dialog does not appear.
              (0, import_jsx_runtime3.jsx)("input", {
                key: "input",
                className: "dfx-input",
                value: directory,
                disabled: busy,
                placeholder: t("dialog.saveAs.directoryPlaceholder"),
                onChange: (event) => {
                  setDirectory(event.target.value);
                  setError(null);
                }
              }),
              (0, import_jsx_runtime3.jsx)("button", {
                key: "choose",
                type: "button",
                className: "dfx-button",
                disabled: busy || picking,
                onClick: choose,
                children: picking ? t("dialog.saveAs.choosing") : t("dialog.saveAs.choose")
              })
            ]
          })
        ]
      }) : (0, import_jsx_runtime3.jsx)("p", {
        key: "hint",
        className: "dfx-dialog-body",
        children: t("dialog.saveAs.downloadHint")
      }),
      oversized ? (0, import_jsx_runtime3.jsx)("p", {
        key: "size",
        className: "dfx-dialog-body",
        children: t("dialog.saveAs.tooLarge", { size: formatBytes(entry.bytes) })
      }) : null,
      (0, import_jsx_runtime3.jsx)("div", { key: "error", className: "dfx-dialog-hint", children: error ?? "" })
    ],
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "confirm",
        type: "button",
        className: "dfx-button",
        "data-primary": "true",
        disabled: busy || canWrite && directory === null,
        onClick: submit,
        children: canWrite ? t("dialog.saveAs.confirm") : t("dialog.saveAs.download")
      })
    ]
  });
}
function TransferDialog({
  direction,
  sources,
  destination: initialDestination,
  canPick,
  busy,
  error,
  onConfirm,
  pickDirectory,
  onCancel,
  t
}) {
  const isCopy = direction === "copyTo";
  const [destination, setDestination] = (0, import_react2.useState)(initialDestination ?? "");
  const [collision, setCollision] = (0, import_react2.useState)("rename");
  const [localError, setLocalError] = (0, import_react2.useState)(null);
  const [picking, setPicking] = (0, import_react2.useState)(false);
  const pickTimeout = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => () => {
    if (pickTimeout.current !== null) clearTimeout(pickTimeout.current);
  }, []);
  const choose = (0, import_react2.useCallback)(async () => {
    setPicking(true);
    setLocalError(null);
    const outcome = await Promise.race([
      Promise.resolve().then(() => pickDirectory()).then((value) => ({ kind: "picked", value })).catch((thrown) => ({ kind: "failed", message: String(thrown?.message ?? thrown) })),
      new Promise((resolve) => {
        pickTimeout.current = setTimeout(() => resolve({ kind: "timeout" }), 3e4);
      })
    ]);
    if (pickTimeout.current !== null) {
      clearTimeout(pickTimeout.current);
      pickTimeout.current = null;
    }
    setPicking(false);
    if (outcome.kind === "picked" && typeof outcome.value === "string" && outcome.value !== "") {
      setDestination(outcome.value);
      return;
    }
    if (outcome.kind === "timeout") {
      setLocalError(t("dialog.transfer.pickerTimeout"));
      return;
    }
    if (outcome.kind === "failed") {
      setLocalError(t("dialog.transfer.pickerFailed", { message: outcome.message }));
      return;
    }
    setLocalError(t("dialog.transfer.pickerUnavailable"));
  }, [pickDirectory, t]);
  const submit = (0, import_react2.useCallback)(() => {
    const target = destination.trim();
    if (target === "") {
      setLocalError(t("dialog.transfer.destinationRequired"));
      return;
    }
    setLocalError(null);
    onConfirm(target, collision);
  }, [collision, destination, onConfirm, t]);
  const count = sources.length;
  const only = count === 1 ? sources[0] : void 0;
  const bodyKey = isCopy ? only === void 0 ? "dialog.transfer.body.copyTo" : "dialog.transfer.body.copyToOne" : only === void 0 ? "dialog.transfer.body.pasteFrom" : "dialog.transfer.body.pasteFromOne";
  const bodyVars = only === void 0 ? { count: String(count) } : { name: only.name };
  const shown = localError ?? error;
  const collisionRow = (value, labelKey) => (0, import_jsx_runtime3.jsx)("label", {
    key: value,
    className: "dfx-transfer-radio",
    "data-dfx-collision": value,
    children: [
      (0, import_jsx_runtime3.jsx)("input", {
        key: "input",
        type: "radio",
        name: "dfx-transfer-collision",
        value,
        checked: collision === value,
        disabled: busy,
        onChange: () => setCollision(value)
      }),
      (0, import_jsx_runtime3.jsx)("span", { key: "label", children: t(labelKey) })
    ]
  });
  const sourceSummary = sources.slice(0, 3).map((source) => source.path).join("\n");
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t(isCopy ? "dialog.transfer.title.copyTo" : "dialog.transfer.title.pasteFrom"),
    onCancel,
    children: [
      (0, import_jsx_runtime3.jsx)("p", {
        key: "body",
        className: "dfx-dialog-body",
        children: t(bodyKey, bodyVars)
      }),
      (0, import_jsx_runtime3.jsx)("div", {
        key: "source",
        className: "dfx-dialog-field",
        children: [
          (0, import_jsx_runtime3.jsx)("span", { key: "label", className: "dfx-dialog-label", children: t("dialog.transfer.source") }),
          (0, import_jsx_runtime3.jsx)("code", {
            key: "value",
            className: "dfx-dialog-path",
            "data-dfx-transfer-source": "true",
            children: count > 3 ? `${sourceSummary}
\u2026` : sourceSummary
          })
        ]
      }),
      (0, import_jsx_runtime3.jsx)("div", {
        key: "destination",
        className: "dfx-dialog-field",
        children: [
          (0, import_jsx_runtime3.jsx)("label", {
            key: "label",
            className: "dfx-dialog-label",
            children: t("dialog.transfer.destination")
          }),
          canPick ? (0, import_jsx_runtime3.jsx)("div", {
            key: "row",
            className: "dfx-dialog-row",
            children: [
              // Editable even with a native picker: typing always works, so the
              // dialog survives a host whose folder dialog never appears.
              (0, import_jsx_runtime3.jsx)("input", {
                key: "input",
                className: "dfx-input",
                value: destination,
                disabled: busy,
                placeholder: t("dialog.transfer.destinationPlaceholder"),
                "aria-label": t("dialog.transfer.destination"),
                "data-dfx-transfer-destination": "true",
                onChange: (event) => {
                  setDestination(event.target.value);
                  setLocalError(null);
                },
                // Enter submits, so a typed path needs no mouse trip.
                onKeyDown: (event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  submit();
                }
              }),
              (0, import_jsx_runtime3.jsx)("button", {
                key: "choose",
                type: "button",
                className: "dfx-button",
                disabled: busy || picking,
                "data-dfx-transfer-choose": "true",
                onClick: choose,
                children: picking ? t("dialog.transfer.choosing") : t("dialog.transfer.choose")
              })
            ]
          }) : (0, import_jsx_runtime3.jsx)("input", {
            key: "input",
            className: "dfx-input",
            value: destination,
            disabled: busy,
            placeholder: t("dialog.transfer.destinationPlaceholder"),
            "aria-label": t("dialog.transfer.destination"),
            "data-dfx-transfer-destination": "true",
            onChange: (event) => {
              setDestination(event.target.value);
              setLocalError(null);
            },
            onKeyDown: (event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              submit();
            }
          })
        ]
      }),
      (0, import_jsx_runtime3.jsx)("fieldset", {
        key: "collision",
        className: "dfx-dialog-field dfx-transfer-collisions",
        children: [
          (0, import_jsx_runtime3.jsx)("legend", { key: "legend", className: "dfx-dialog-label", children: t("dialog.transfer.collision") }),
          collisionRow("rename", "dialog.transfer.collisionRename"),
          collisionRow("overwrite", "dialog.transfer.collisionOverwrite"),
          collisionRow("skip", "dialog.transfer.collisionSkip")
        ]
      }),
      (0, import_jsx_runtime3.jsx)("div", {
        key: "error",
        className: "dfx-dialog-hint",
        "data-dfx-transfer-error": "true",
        children: shown ?? ""
      })
    ],
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "confirm",
        type: "button",
        className: "dfx-button",
        "data-primary": "true",
        "data-dfx-transfer-confirm": "true",
        disabled: busy,
        onClick: submit,
        children: busy ? t("dialog.transfer.working") : t(isCopy ? "dialog.transfer.confirmCopy" : "dialog.transfer.confirmPaste")
      })
    ]
  });
}
function OverwriteDialog({ name, busy, onConfirm, onCancel, t }) {
  return (0, import_jsx_runtime3.jsx)(Dialog, {
    title: t("dialog.saveAs.title"),
    onCancel,
    children: (0, import_jsx_runtime3.jsx)("p", {
      key: "body",
      className: "dfx-dialog-body",
      "data-danger": "true",
      children: t("dialog.saveAs.overwrite", { name })
    }),
    actions: [
      (0, import_jsx_runtime3.jsx)("button", {
        key: "cancel",
        type: "button",
        className: "dfx-button",
        disabled: busy,
        onClick: onCancel,
        children: t("dialog.cancel")
      }),
      (0, import_jsx_runtime3.jsx)("button", {
        key: "confirm",
        type: "button",
        className: "dfx-button",
        "data-danger": "true",
        disabled: busy,
        onClick: onConfirm,
        children: t("dialog.saveAs.confirm")
      })
    ]
  });
}

// src/client/overlay.jsx
function useRowBox(path, revision) {
  const [box, setBox] = (0, import_react3.useState)(null);
  (0, import_react3.useLayoutEffect)(() => {
    if (path === null) {
      setBox(null);
      return;
    }
    const measure = () => {
      const row = findRow(path);
      if (row === null) {
        setBox(null);
        return;
      }
      const rect = rowAnchor(row).getBoundingClientRect();
      setBox((previous) => {
        if (previous !== null && previous.left === rect.left && previous.top === rect.top && previous.width === rect.width && previous.height === rect.height) {
          return previous;
        }
        return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      });
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [path, revision]);
  return box;
}
function HoverAtButton({ entry, revision, onClick, t }) {
  const path = entry === null ? null : entry.path;
  const clickRef = (0, import_react3.useRef)(onClick);
  clickRef.current = onClick;
  const entryRef = (0, import_react3.useRef)(entry);
  entryRef.current = entry;
  void revision;
  (0, import_react3.useEffect)(() => {
    if (path === null) return void 0;
    const row = findRow(path);
    if (row === null) return void 0;
    const anchor = rowAnchor(row);
    anchor.style.position = "relative";
    anchor.dataset.dfxHover = "true";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "dfx-row-at";
    button.dataset.visible = "true";
    button.title = t("aria.atButton");
    button.setAttribute("aria-label", t("aria.atButton"));
    button.innerHTML = ICON_AT_HTML;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const current = entryRef.current;
      clickRef.current(current === null ? { path } : current);
    });
    anchor.appendChild(button);
    return () => {
      button.remove();
      delete anchor.dataset.dfxHover;
      anchor.style.removeProperty("position");
    };
  }, [path, t]);
  return null;
}
function rowAnchor(row) {
  for (const child of row.children) {
    if (child instanceof HTMLElement && child.tagName !== "UL") return child;
  }
  return row;
}
function InlineRename({ entry, revision, busy, onCommit, onCancel, error, t }) {
  const box = useRowBox(entry.path, revision);
  const [value, setValue] = (0, import_react3.useState)(entry.name);
  const inputRef = (0, import_react3.useRef)(null);
  const [rowMissing, setRowMissing] = (0, import_react3.useState)(false);
  const settledRef = (0, import_react3.useRef)(false);
  const settle = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    const input = inputRef.current;
    const live = input instanceof HTMLInputElement ? input.value : value;
    const name = live.trim();
    if (name === "" || name === entry.name) {
      onCancel();
      return;
    }
    setValue(name);
    onCommit(name);
  };
  const dismiss = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    onCancel();
  };
  (0, import_react3.useEffect)(() => {
    setValue(entry.name);
  }, [entry.name, entry.path]);
  const focusedRef = (0, import_react3.useRef)(false);
  (0, import_react3.useEffect)(() => {
    const input = inputRef.current;
    if (!(input instanceof HTMLInputElement)) return;
    if (focusedRef.current) return;
    focusedRef.current = true;
    input.focus();
    const dot = entry.name.lastIndexOf(".");
    if (dot > 0) input.setSelectionRange(0, dot);
    else input.select();
  }, [box, entry.name]);
  (0, import_react3.useEffect)(() => {
    if (box === null) {
      setRowMissing(findRow(entry.path) === null);
      return;
    }
    setRowMissing(false);
  }, [box, entry.path]);
  (0, import_react3.useEffect)(() => {
    if (rowMissing) dismiss();
  }, [rowMissing]);
  if (box === null) return null;
  if (rowMissing) return null;
  return (0, import_jsx_runtime4.jsx)("input", {
    ref: inputRef,
    className: "dfx-rename-input",
    value,
    disabled: busy,
    "aria-label": t("dialog.rename.label"),
    "data-invalid": error === null ? void 0 : "true",
    style: {
      left: `${String(box.left + 6)}px`,
      top: `${String(box.top + 1)}px`,
      width: `${String(Math.max(120, box.width - 12))}px`,
      height: `${String(Math.max(20, box.height - 2))}px`
    },
    onChange: (event) => setValue(event.target.value),
    onBlur: () => {
      if (busy || rowMissing) return;
      settle();
    },
    onKeyDown: (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "Enter") {
        event.preventDefault();
        settle();
        return;
      }
      if (event.key === "Escape") {
        if (event.isComposing || event.keyCode === 229) return;
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }
    },
    onPointerDown: (event) => event.stopPropagation(),
    onClick: (event) => event.stopPropagation(),
    onContextMenu: (event) => {
      event.preventDefault();
      event.stopPropagation();
    }
  });
}
function ToastStack({ toasts }) {
  if (toasts.length === 0) return null;
  return (0, import_jsx_runtime4.jsx)("div", {
    className: "dfx-toast-stack",
    role: "status",
    "aria-live": "polite",
    children: toasts.map((toast) => (0, import_jsx_runtime4.jsx)("div", {
      key: toast.id,
      className: "dfx-toast",
      "data-level": toast.level,
      children: toast.text
    }))
  });
}
function Overlay({ controller }) {
  const state = (0, import_react3.useSyncExternalStore)(controller.store.subscribe, controller.store.get, controller.store.get);
  const t = controller.t;
  const items = state.menu === null ? [] : menuItemsFor({
    kind: state.menu.kind,
    canReveal: state.canReveal !== false,
    canAddToChat: controller.canAddToChat(),
    // The update verb is offered everywhere the menu is, so a user who cannot
    // reach another surface can still check for a new release.
    canUpdate: true,
    // Read straight from the shared snapshot, never probed here: the menu
    // builder is synchronous, and these two flags are exactly why it can stay
    // that way. An unprobed clipboard leaves both false, which renders the
    // verbs disabled with a reason instead of offering a click that would fail.
    clipboardSupported: state.clipboardSupported === true,
    clipboardHasFiles: state.clipboardHasFiles === true
  }).map((item) => item.kind === "separator" ? item : {
    ...item,
    label: t(item.labelKey),
    hint: item.hintKey === void 0 ? void 0 : t(item.hintKey)
  });
  const onActivate = (0, import_react3.useCallback)((item) => {
    controller.runMenuAction(item.action);
  }, [controller]);
  const onMenuClose = (0, import_react3.useCallback)(() => {
    controller.store.set({ menu: null });
  }, [controller]);
  return (0, import_jsx_runtime4.jsx)("div", {
    className: "dfx-root",
    children: [
      state.menu === null ? null : (0, import_jsx_runtime4.jsx)(ContextMenu, {
        key: "menu",
        anchor: state.menu.anchor,
        items,
        onActivate,
        onClose: onMenuClose,
        t
      }),
      state.dialog === null ? null : renderDialog(state, controller, t),
      (0, import_jsx_runtime4.jsx)(HoverAtButton, {
        key: "at",
        entry: state.hover,
        revision: state.revision,
        onClick: (entry) => controller.addToChat(entry),
        t
      }),
      state.renaming === null ? null : (0, import_jsx_runtime4.jsx)(InlineRename, {
        key: `rename-${state.renaming.path}`,
        entry: state.renaming,
        revision: state.revision,
        busy: state.busy,
        error: state.renameError,
        onCommit: (name) => controller.commitInlineRename(name),
        onCancel: () => controller.cancelInlineRename(),
        t
      }),
      (0, import_jsx_runtime4.jsx)(ToastStack, { key: "toasts", toasts: state.toasts })
    ]
  });
}
function renderDialog(state, controller, t) {
  const dialog = state.dialog;
  const entry = dialog.entry;
  if (dialog.kind === "delete") {
    return (0, import_jsx_runtime4.jsx)(DeleteDialog, {
      entry,
      permanent: dialog.permanent === true,
      busy: state.busy,
      onConfirm: (permanent) => controller.confirmDelete(permanent),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  if (dialog.kind === "saveAs") {
    return (0, import_jsx_runtime4.jsx)(SaveAsDialog, {
      entry,
      canWrite: dialog.canWrite === true,
      busy: state.busy,
      pickDirectory: (name) => controller.pickDirectory(name),
      onConfirm: (name, directory) => controller.confirmSaveAs(name, directory),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  if (dialog.kind === "overwrite") {
    return (0, import_jsx_runtime4.jsx)(OverwriteDialog, {
      name: dialog.name,
      busy: state.busy,
      onConfirm: () => controller.confirmOverwrite(),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  if (dialog.kind === "transfer") {
    return (0, import_jsx_runtime4.jsx)(TransferDialog, {
      // `key` on the direction so switching from a copy dialog straight to a
      // paste dialog remounts instead of reusing the previous destination state.
      key: `${String(dialog.direction)}-${(dialog.sources ?? []).map((source) => source.path).join("|")}`,
      direction: dialog.direction,
      sources: dialog.sources ?? [],
      destination: typeof dialog.destination === "string" ? dialog.destination : "",
      canPick: dialog.canPick === true,
      busy: state.busy,
      error: state.transferError,
      pickDirectory: (name) => controller.pickDirectory(name),
      onConfirm: dialog.direction === "copyTo" ? (destination, collision) => controller.confirmCopyTo(destination, collision) : (destination, collision) => controller.confirmPasteFrom(destination, collision),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  if (dialog.kind === "create") {
    return (0, import_jsx_runtime4.jsx)(NewEntryDialog, {
      kind: dialog.createKind,
      entry: dialog.entry,
      error: state.createError,
      busy: state.busy,
      onConfirm: (name) => controller.confirmCreate(name),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  if (dialog.kind === "update") {
    return (0, import_jsx_runtime4.jsx)(UpdateDialog, {
      stage: dialog.stage,
      info: dialog.stage === "ready" || dialog.stage === "applying" ? dialog.info : dialog.info ?? state.update,
      message: dialog.message ?? null,
      busy: state.updateBusy === true,
      onApply: () => controller.applyUpdate(),
      onRecheck: () => controller.checkUpdate({ force: true }),
      onCancel: () => controller.closeDialog(),
      t
    });
  }
  return null;
}

// src/client/styles.js
var CSS = `
.dfx-root {
  --dfx-radius: var(--dsw-radius-lg);
  --dfx-radius-md: var(--dsw-radius-md);
  --dfx-radius-sm: var(--dsw-radius-sm);
  --dfx-row-height: 34px;
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2147483000;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

/* \u2500\u2500 Menu \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The same compact translucent card the harness's own menus draw. */

.dfx-menu {
  position: fixed;
  box-sizing: border-box;
  min-width: 208px;
  max-width: 320px;
  padding: 4px;
  display: flex;
  flex-direction: column;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-menu-surface-fill, var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1)));
  backdrop-filter: var(--dsw-menu-backdrop-filter, none);
  border: 0;
  border-radius: var(--dfx-radius);
  box-shadow: var(--dsw-elevation-prominent, 0 6px 24px rgba(0, 0, 0, 0.16));
  pointer-events: auto;
  outline: none;
}

.dfx-menu-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--dfx-row-height);
  box-sizing: border-box;
  padding: 6px 8px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--dfx-radius-md);
  cursor: pointer;
  white-space: nowrap;
}

@media (hover: hover) {
  .dfx-menu-item[data-active='true']:not([aria-disabled='true']) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dfx-menu-item[aria-disabled='true'] {
  opacity: 0.4;
  cursor: not-allowed;
}

.dfx-menu-item[aria-disabled='true'][data-active='true'] {
  background: transparent;
}

.dfx-menu-item[data-danger='true'] {
  color: var(--dsw-alias-state-error-primary);
}

@media (hover: hover) {
  .dfx-menu-item[data-danger='true'][data-active='true']:not([aria-disabled='true']) {
    background: var(--dsw-alias-interactive-bg-hover-danger, var(--dsw-alias-interactive-bg-hover));
  }
}

.dfx-menu-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--dsw-alias-menu-icon, var(--dsw-alias-label-secondary));
}

.dfx-menu-icon svg {
  width: 14px;
  height: 14px;
}

.dfx-menu-item[data-danger='true'] .dfx-menu-icon {
  color: var(--dsw-alias-state-error-primary);
}

.dfx-menu-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dfx-menu-shortcut {
  flex: none;
  margin-inline-start: auto;
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary));
  font-size: 11px;
  line-height: 16px;
}

.dfx-menu-separator {
  height: 0.5px;
  margin: 3px 8px;
  background: var(--dsw-alias-border-l2);
}

/* \u2500\u2500 Dialogs \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The harness's own Modal: a full-viewport layer with 24px of air, a blurred
   mask at --dsw-alias-bg-mask-1, and a card on the secondary layer with the
   prominent elevation and the panel radius. */

.dfx-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  box-sizing: border-box;
  background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.24));
  backdrop-filter: var(--dsw-mask-blur, none);
  pointer-events: auto;
}

.dfx-dialog {
  box-sizing: border-box;
  position: relative;
  width: min(380px, 100%);
  max-height: 100%;
  padding: 22px 24px 24px;
  overflow: auto;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1));
  border: 0;
  border-radius: var(--dsw-radius-panel, var(--dfx-radius));
  box-shadow: var(--dsw-elevation-prominent, 0 16px 48px rgba(0, 0, 0, 0.24));
}

.dfx-dialog-wide {
  width: min(480px, 100%);
}

.dfx-dialog-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  color: var(--dsw-alias-label-primary);
}

.dfx-dialog-body {
  margin: 0 0 14px;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 22px;
  word-break: break-word;
}

.dfx-dialog-body[data-danger='true'] {
  color: var(--dsw-alias-state-error-primary);
}

.dfx-dialog-path {
  display: block;
  margin-top: 6px;
  padding: 6px 8px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1));
  border-radius: var(--dfx-radius-sm);
  font-family: var(--dsh-font-family-code, var(--dsh-font-family-code-default, ui-monospace, monospace));
  font-size: 12px;
  word-break: break-all;
  max-height: 96px;
  overflow: auto;
}

.dfx-dialog-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.dfx-dialog-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}

.dfx-input {
  width: 100%;
  box-sizing: border-box;
  padding: 6px 10px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dfx-radius-sm);
  outline: none;
}

.dfx-input:focus {
  border-color: var(--dsw-alias-brand-primary);
}

.dfx-input[data-invalid='true'] {
  border-color: var(--dsw-alias-state-error-primary);
}

.dfx-dialog-hint {
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
  min-height: 18px;
}

.dfx-dialog-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dfx-dialog-row .dfx-input {
  flex: 1;
}

.dfx-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

/* \u2500\u2500 Buttons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The harness's own Button: transparent by default, data-primary filled,
   data-danger on the error fill. */

.dfx-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 0;
  border-radius: var(--dfx-radius-sm);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  cursor: pointer;
}

@media (hover: hover) {
  .dfx-button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dfx-button:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.dfx-button[data-primary='true'] {
  color: var(--dsw-alias-label-primary-foreground);
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));
  box-shadow: none;
}

@media (hover: hover) {
  .dfx-button[data-primary='true']:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary));
  }
}

.dfx-button[data-danger='true'] {
  color: var(--dsw-alias-label-primary-foreground);
  background: var(--dsw-alias-state-error-primary);
  box-shadow: none;
}

.dfx-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* \u2500\u2500 Toasts \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The harness's own Toast: a banner at the top of the frame on the
   always-dark toast surface, never intercepting clicks. */

.dfx-toast-stack {
  position: fixed;
  top: 40px;
  left: 50%;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  transform: translateX(-50%);
  pointer-events: none;
}

.dfx-toast {
  width: max-content;
  max-width: min(640px, calc(100vw - 48px));
  padding: 12px 16px;
  border-radius: var(--dfx-radius);
  background: var(--dsw-alias-toast-bg, var(--dsw-alias-label-primary));
  color: var(--dsw-alias-toast-label, var(--dsw-alias-label-primary-foreground));
  box-shadow: var(--dsw-shadow-lv3, 0 8px 28px rgba(0, 0, 0, 0.2));
  font-size: 14px;
  line-height: 22px;
  pointer-events: none;
  word-break: break-word;
  animation: dfx-toast-in 160ms ease-out;
}

.dfx-toast[data-level='error'] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-error-primary), var(--dsw-shadow-lv3, 0 8px 28px rgba(0, 0, 0, 0.2));
}

.dfx-toast[data-level='success'] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-success-primary), var(--dsw-shadow-lv3, 0 8px 28px rgba(0, 0, 0, 0.2));
}

@keyframes dfx-toast-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .dfx-toast {
    animation: none;
  }
}

/* \u2500\u2500 Hover "@" button \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Anchored to the row's own row box (never the row's <li>, which also contains
   an expanded folder's whole subtree), so expanding a folder cannot move it. */

.dfx-row-at {
  position: absolute;
  top: 50%;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  transform: translateY(-50%);
  color: var(--dsw-alias-menu-icon, var(--dsw-alias-label-tertiary));
  background: transparent;
  border: 0;
  border-radius: var(--dsw-radius-xs, var(--dfx-radius-sm));
  cursor: pointer;
  pointer-events: auto;
  z-index: 2;
}

.dfx-row-at svg {
  width: 14px;
  height: 14px;
}

@media (hover: hover) {
  .dfx-row-at:hover {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

/* Keep the file name clear of the hover button while it is shown. The row's own
   trigger is the only button that needs the extra inset; the hover button itself
   is excluded so its own box is untouched. */
[data-dfx-hover='true'] > button:not(.dfx-row-at) {
  padding-right: 30px;
}

/* \u2500\u2500 Inline rename editor \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.dfx-rename-input {
  position: absolute;
  box-sizing: border-box;
  margin: 0;
  padding: 0 6px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-brand-primary);
  border-radius: var(--dfx-radius-sm);
  outline: none;
  z-index: 3;
  /* The overlay root is click-through (pointer-events: none) so the floating
     layer never blocks the application; every element that must receive input
     has to opt back in. Without this the inline editor could not be clicked,
     the pointer landed on the page behind it, and the resulting blur made the
     rename look like it silently did nothing. */
  pointer-events: auto;
}

.dfx-hidden-probe {
  display: none;
}

/* \u2500\u2500 Update dialog \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The version rows read as a small definition list, aligned so "installed" and
   "available" can be compared at a glance. */

.dfx-update-versions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.dfx-update-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.dfx-update-version {
  font-family: var(--dsh-font-family-code, var(--dsh-font-family-code-default, ui-monospace, monospace));
  font-size: 12px;
  color: var(--dsw-alias-label-primary);
}

/* \u2500\u2500 Transfer dialog \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The collision choice is a small radio group, stacked rather than a select,
   so all three outcomes are visible without opening anything. */

.dfx-transfer-collisions {
  margin: 0 0 12px;
  padding: 0;
  border: 0;
}

.dfx-transfer-collisions > .dfx-dialog-label {
  display: block;
  margin-bottom: 6px;
  padding: 0;
}

.dfx-transfer-radio {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  cursor: pointer;
}

.dfx-transfer-radio input {
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
}

.dfx-transfer-radio input:disabled {
  cursor: default;
}
`;

// src/client/index.js
var inject = [
  "slots",
  "locale",
  "remote",
  "remote.desktopFiles",
  "remote.directoryPicker",
  "sessions",
  "sidebarRight"
];
var composers = /* @__PURE__ */ new Map();
var workspaceRoots = /* @__PURE__ */ new Map();
var useNoSessions = () => void 0;
function ComposerProbe({ sessionId, inputActions, useSessions }) {
  const key = String(sessionId);
  const readSessions = typeof useSessions === "function" ? useSessions : useNoSessions;
  const cwd = readSessions((sessions) => sessions.byId[key]?.cwd);
  (0, import_react4.useEffect)(() => {
    composers.set(key, inputActions);
    return () => {
      if (composers.get(key) === inputActions) composers.delete(key);
    };
  }, [key, inputActions]);
  (0, import_react4.useEffect)(() => {
    if (typeof cwd === "string" && cwd !== "") workspaceRoots.set(key, cwd);
    else workspaceRoots.delete(key);
  }, [key, cwd]);
  return null;
}
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), "dsh-file-extension: dictionaries");
  const t = ctx.locale.bind(NS);
  const slots = ctx.get("slots");
  if (slots === void 0) return;
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = "dsh-file-extension";
    tag.dataset.pluginCss = "dsh-file-extension/client.css";
    tag.textContent = CSS;
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "dsh-file-extension: styles");
  const sessionId = () => {
    const mounted = ctx.get("sidebarRight")?.mounted?.getSnapshot?.();
    if (typeof mounted === "string" && mounted !== "") return mounted;
    const marker = document.querySelector("[data-sidebar-right-session]");
    const id = marker?.getAttribute("data-sidebar-right-session");
    return typeof id === "string" && id !== "" ? id : void 0;
  };
  const workspaceRoot = () => {
    const id = sessionId();
    if (id === void 0) return void 0;
    return workspaceRoots.get(id);
  };
  const composer = () => {
    const id = sessionId();
    if (id === void 0) return void 0;
    return composers.get(id);
  };
  const reveal = async (path) => {
    const desktop = ctx.get("remote.desktopFiles");
    if (desktop?.open === void 0) return false;
    const result = await desktop.open({ path, action: "reveal" });
    return result?.ok === true;
  };
  const openResource = (path) => {
    const id = sessionId();
    const sidebar = ctx.get("sidebarRight");
    if (id === void 0 || sidebar === void 0) throw new Error("no sidebar to open into");
    const address = fileAddress(id, path, workspaceRoot());
    sidebar.openResource(address);
  };
  const closePreview = (path) => {
    const id = sessionId();
    const sidebar = ctx.get("sidebarRight");
    if (id === void 0 || sidebar === void 0) return;
    const address = fileAddress(id, path, workspaceRoot());
    try {
      const tabs = sidebar.tabsIn(id) ?? [];
      for (const tab of tabs) {
        if (tab?.contentId === address) sidebar.closeIn(id, tab.id);
      }
    } catch {
    }
  };
  const pickDirectory = async () => {
    try {
      const picker = ctx.get("remote.directoryPicker");
      if (picker?.pick === void 0) return null;
      const result = await picker.pick();
      return result?.ok === true ? result.value ?? null : null;
    } catch {
      return null;
    }
  };
  const download = (name, base64) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    const blob = new Blob([bytes]);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e4);
  };
  let revealAvailable;
  const canReveal = async () => {
    if (revealAvailable !== void 0) return revealAvailable;
    try {
      const desktop = ctx.get("remote.desktopFiles");
      if (typeof desktop?.canOpen !== "function") {
        revealAvailable = false;
        return revealAvailable;
      }
      const result = await desktop.canOpen();
      revealAvailable = result?.ok === true && result.value === true;
    } catch {
      revealAvailable = false;
    }
    return revealAvailable;
  };
  const insertReference = (entry, reference, span) => {
    const id = sessionId();
    if (id === void 0 || span === void 0) return false;
    try {
      const sessions = ctx.get("sessions");
      const actx = sessions?.scope?.(id);
      if (actx === void 0) return false;
      const conversation = actx.get("conversation");
      const input = conversation?.input?.for?.(actx);
      if (input?.insertReference === void 0) return false;
      return input.insertReference(reference, span) === true;
    } catch (error) {
      console.warn("[dsh-file-extension] reference insert failed:", error);
      return false;
    }
  };
  const controller = createController({
    t,
    sessionId,
    workspaceRoot,
    composer,
    insertReference,
    reveal,
    canReveal,
    openResource,
    closePreview,
    pickDirectory,
    download,
    afterMutation: () => {
      const { store } = controller;
      store.set({ revision: store.get().revision + 1 });
    }
  });
  ctx.effect(() => controller.attach(), "dsh-file-extension: row listeners");
  slots.inject("shell.overlay", () => slots.register({
    name: "shell.overlay",
    id: "dsh-file-extension",
    order: 60,
    locale: NS
  }, () => (0, import_react4.createElement)(Overlay, { controller })));
  slots.inject("conversation.input.dock", () => slots.register({
    name: "conversation.input.dock",
    id: "dsh-file-extension-composer",
    order: 90,
    locale: NS
  }, ComposerProbe));
  ctx.effect(() => () => {
    controller.dispose();
    composers.clear();
    workspaceRoots.clear();
  }, "dsh-file-extension: teardown");
}
function fileAddress(sessionId, path, root) {
  const encodeSegment = (segment) => encodeURIComponent(segment).replace(/%3A/gi, ":");
  let target = path.replace(/\\/g, "/");
  if (typeof root === "string" && root !== "") {
    const normalizedRoot = root.replace(/\\/g, "/").replace(/\/+$/, "");
    if (target === normalizedRoot) target = "";
    else if (target.startsWith(`${normalizedRoot}/`)) target = target.slice(normalizedRoot.length + 1);
  }
  target = target.replace(/^(?:\.\/)+/, "");
  const encoded = target.split("/").map(encodeSegment).join("/");
  return `dsh-resource://file/session/${encodeSegment(sessionId)}/${encoded}`;
}

    })(module, exports, require);
    return module.exports;
  },
});
