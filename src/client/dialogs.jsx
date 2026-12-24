/**
 * The plugin's dialogs: delete confirmation, save-as, and overwrite.
 *
 * Each is a small controlled component rendered into the plugin's overlay. They
 * share one shell so focus handling, Escape, and the button row behave the same
 * everywhere. Rename is deliberately absent: it is an inline editor over the row
 * rather than a modal, so it lives in `overlay.jsx`.
 *
 * @module dsh-file-extension/client/dialogs
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { jsx } from 'react/jsx-runtime'
import { formatBytes } from './store.js'

/**
 * Trap focus inside a dialog and restore it on close.
 *
 * @param {import('react').RefObject<HTMLElement>} ref - the dialog element.
 * @param {() => void} onCancel - Escape handler.
 */
function useDialogBehavior(ref, onCancel) {
  const onCancelRef = useRef(onCancel)
  onCancelRef.current = onCancel
  useEffect(() => {
    const element = ref.current
    if (element === null) return
    const previouslyFocused = document.activeElement
    const focusable = () => [...element.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
    )].filter((node) => node instanceof HTMLElement)

    // Focus the first sensible control: an input when there is one, so typing
    // starts immediately, otherwise the primary action. Selecting the text is
    // left to rename-style editors, never done on every dialog re-render.
    const first = element.querySelector('input:not(:disabled)')
    if (first instanceof HTMLElement) {
      first.focus()
    } else {
      const candidates = focusable()
      const primary = element.querySelector('[data-primary="true"], [data-danger="true"]')
      const target = primary instanceof HTMLElement ? primary : candidates[0]
      target?.focus()
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onCancelRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const candidates = focusable()
      if (candidates.length === 0) return
      const firstNode = candidates[0]
      const lastNode = candidates[candidates.length - 1]
      if (event.shiftKey && document.activeElement === firstNode) {
        event.preventDefault()
        lastNode.focus()
      } else if (!event.shiftKey && document.activeElement === lastNode) {
        event.preventDefault()
        firstNode.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [ref])
}

/**
 * Shared dialog frame.
 *
 * @param {object} props - component props.
 * @param {string} props.title - heading text.
 * @param {unknown} props.children - body content.
 * @param {unknown} props.actions - the button row.
 * @param {string} [props.extraClass] - an additional dialog class.
 * @param {() => void} props.onCancel - backdrop dismissal.
 * @returns {unknown} the dialog.
 */
function Dialog({ title, children, actions, extraClass, onCancel }) {
  const ref = useRef(null)
  useDialogBehavior(ref, onCancel)
  return jsx('div', {
    className: 'dfx-dialog-backdrop',
    onPointerDown: (event) => {
      if (event.target === event.currentTarget) onCancel()
    },
    children: jsx('div', {
      ref,
      className: extraClass === undefined ? 'dfx-dialog' : `dfx-dialog ${extraClass}`,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': title,
      onContextMenu: (event) => event.preventDefault(),
      children: [
        jsx('h2', { key: 'title', className: 'dfx-dialog-title', children: title }),
        ...children,
        jsx('div', { key: 'actions', className: 'dfx-dialog-actions', children: actions }),
      ],
    }),
  })
}

/**
 * Confirm a deletion, wording the body by the mode that will actually run.
 *
 * @param {object} props - component props.
 * @param {{ name: string, path: string, kind: string }} props.entry - the target.
 * @param {boolean} props.permanent - true when the recycle bin is unavailable.
 * @param {boolean} props.busy - true while the request is in flight.
 * @param {(permanent: boolean) => void} props.onConfirm - accept.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function DeleteDialog({ entry, permanent, busy, onConfirm, onCancel, t }) {
  const isDirectory = entry.kind === 'directory'
  const bodyKey = permanent
    ? (isDirectory ? 'dialog.delete.bodyPermanentDirectory' : 'dialog.delete.bodyPermanent')
    : (isDirectory ? 'dialog.delete.bodyDirectory' : 'dialog.delete.body')
  return jsx(Dialog, {
    title: t('dialog.delete.title', { name: entry.name }),
    onCancel,
    children: [
      jsx('p', {
        key: 'body',
        className: 'dfx-dialog-body',
        'data-danger': permanent ? 'true' : undefined,
        children: t(bodyKey),
      }),
      jsx('code', { key: 'path', className: 'dfx-dialog-path', children: entry.path }),
    ],
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'confirm',
        type: 'button',
        className: 'dfx-button',
        'data-danger': 'true',
        'data-primary': permanent ? undefined : 'true',
        disabled: busy,
        onClick: () => onConfirm(permanent),
        children: permanent ? t('dialog.delete.confirmPermanent') : t('dialog.delete.confirm'),
      }),
    ],
  })
}

/**
 * Create a new file or folder inside one directory.
 *
 * The name is validated locally only for immediate feedback — the Host is the
 * real guard, and its refusals come back through `error` and keep the prompt
 * open so the user can correct the name instead of losing it.
 *
 * @param {object} props - component props.
 * @param {'file' | 'directory'} props.kind - what to create.
 * @param {{ name: string, path: string }} props.entry - the containing directory.
 * @param {string | null} props.error - a Host refusal to show.
 * @param {boolean} props.busy - true while the request is in flight.
 * @param {(name: string) => void} props.onConfirm - accept.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function NewEntryDialog({ kind, entry, error, busy, onConfirm, onCancel, t }) {
  const [name, setName] = useState(kind === 'file' ? 'untitled.txt' : 'new-folder')
  const isFile = kind === 'file'
  const submit = useCallback(() => {
    const trimmed = name.trim()
    if (trimmed === '') return
    onConfirm(trimmed)
  }, [name, onConfirm])
  return jsx(Dialog, {
    title: t(isFile ? 'dialog.newFile.title' : 'dialog.newFolder.title'),
    onCancel,
    children: [
      jsx('p', {
        key: 'body',
        className: 'dfx-dialog-body',
        children: t(isFile ? 'dialog.newFile.body' : 'dialog.newFolder.body', { name: entry.name }),
      }),
      jsx('div', {
        key: 'field',
        className: 'dfx-dialog-field',
        children: [
          jsx('label', { key: 'label', className: 'dfx-dialog-label', children: t('dialog.newEntry.label') }),
          jsx('input', {
            key: 'input',
            className: 'dfx-input',
            value: name,
            disabled: busy,
            'data-dfx-new-entry': isFile ? 'file' : 'folder',
            'aria-label': t('dialog.newEntry.label'),
            'data-invalid': error === null ? undefined : 'true',
            onChange: (event) => setName(event.target.value),
            onKeyDown: (event) => {
              if (event.isComposing || event.keyCode === 229) return
              if (event.key !== 'Enter') return
              event.preventDefault()
              submit()
            },
          }),
        ],
      }),
      jsx('div', { key: 'hint', className: 'dfx-dialog-hint', children: error ?? '' }),
    ],
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'confirm',
        type: 'button',
        className: 'dfx-button',
        'data-primary': 'true',
        disabled: busy || name.trim() === '',
        onClick: submit,
        children: t('dialog.newEntry.confirm'),
      }),
    ],
  })
}

/**
 * Show, and optionally apply, a plugin update.
 *
 * Three honest states matter here: which version is installed, which one exists,
 * and whether this deployment can install it at all. When it cannot, the dialog
 * shows the exact command to run rather than an "updated" message that would be
 * false while the old code is still loaded.
 *
 * @param {object} props - component props.
 * @param {string} props.stage - 'checking' | 'ready' | 'applying' | 'manual' | 'done' | 'error'.
 * @param {object | null} props.info - the Host's check/apply result.
 * @param {string | null} props.message - an error sentence.
 * @param {boolean} props.busy - true while a request is in flight.
 * @param {() => void} props.onApply - install the newest release.
 * @param {() => void} props.onRecheck - run the check again.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function UpdateDialog({ stage, info, message, busy, onApply, onRecheck, onCancel, t }) {
  const current = info?.current ?? '—'
  const latest = info?.latest ?? '—'
  const body = []
  body.push(jsx('div', {
    key: 'versions',
    className: 'dfx-update-versions',
    'data-dfx-update-state': stage,
    children: [
      jsx('div', {
        key: 'current',
        className: 'dfx-update-row',
        children: [
          jsx('span', { key: 'k', className: 'dfx-dialog-label', children: t('dialog.update.current') }),
          jsx('code', { key: 'v', className: 'dfx-update-version', 'data-dfx-update-current': 'true', children: current }),
        ],
      }),
      jsx('div', {
        key: 'latest',
        className: 'dfx-update-row',
        children: [
          jsx('span', { key: 'k', className: 'dfx-dialog-label', children: t('dialog.update.latest') }),
          jsx('code', { key: 'v', className: 'dfx-update-version', 'data-dfx-update-latest': 'true', children: latest }),
        ],
      }),
    ],
  }))
  if (stage === 'checking') {
    body.push(jsx('p', { key: 'state', className: 'dfx-dialog-body', children: t('dialog.update.checking') }))
  } else if (stage === 'error') {
    body.push(jsx('p', {
      key: 'state',
      className: 'dfx-dialog-body',
      'data-danger': 'true',
      children: t('dialog.update.failed', { message: message ?? '' }),
    }))
  } else if (stage === 'manual') {
    body.push(jsx('p', {
      key: 'state',
      className: 'dfx-dialog-body',
      // A refusal carries its own reason; showing that is more useful than the
      // generic sentence, and it is what makes the outcome verifiable.
      children: info?.output !== undefined && info.output !== null && info.output !== ''
        ? String(info.output)
        : t('dialog.update.manual'),
    }))
    body.push(jsx('code', {
      key: 'command',
      className: 'dfx-dialog-path',
      'data-dfx-update-command': 'true',
      children: info?.manualCommand ?? '',
    }))
    if (info?.manualCommandUsable === false) {
      body.push(jsx('p', {
        key: 'unusable',
        className: 'dfx-dialog-body',
        children: t('dialog.update.manualUnusable'),
      }))
    }
  } else if (stage === 'done') {
    body.push(jsx('p', {
      key: 'state',
      className: 'dfx-dialog-body',
      children: info?.restartRequired === true ? t('dialog.update.restart') : t('dialog.update.available'),
    }))
  } else if (info?.hasUpdate === true) {
    body.push(jsx('p', { key: 'state', className: 'dfx-dialog-body', children: t('dialog.update.available') }))
  } else if (info?.hasUpdate === null || info?.checked === false) {
    // The question was not answered — GitHub could not be consulted, or the two
    // versions could not be compared. This must never fall through to the
    // "up to date" branch below: that is the bug that told a user on 0.2.0 that
    // 0.2.0 was the latest release while 0.3.0 was already published.
    body.push(jsx('p', {
      key: 'state',
      className: 'dfx-dialog-body',
      'data-danger': 'true',
      'data-dfx-update-unresolved': 'true',
      children: t('dialog.update.unresolved'),
    }))
    if (typeof info?.note === 'string' && info.note !== '') {
      body.push(jsx('p', { key: 'unresolvedNote', className: 'dfx-dialog-body', children: info.note }))
    }
  } else if (info?.upToDate === true || info?.hasUpdate === false) {
    body.push(jsx('p', { key: 'state', className: 'dfx-dialog-body', children: t('dialog.update.upToDate') }))
  }
  const canApply = stage === 'ready' && info?.hasUpdate === true
  return jsx(Dialog, {
    title: t('dialog.update.title'),
    extraClass: 'dfx-dialog-wide',
    onCancel,
    children: body,
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'recheck',
        type: 'button',
        className: 'dfx-button',
        disabled: busy || stage === 'checking' || stage === 'applying',
        'data-dfx-update-recheck': 'true',
        onClick: onRecheck,
        children: t('dialog.update.recheck'),
      }),
      stage === 'ready' || stage === 'applying'
        ? jsx('button', {
          key: 'apply',
          type: 'button',
          className: 'dfx-button',
          'data-primary': 'true',
          'data-dfx-update-apply': 'true',
          disabled: busy || !canApply,
          onClick: onApply,
          children: stage === 'applying' ? t('dialog.update.applying') : t('dialog.update.apply'),
        })
        : null,
    ],
  })
}

/**
 * Save a copy: name plus destination folder.
 *
 * When the Host can write to disk, the destination is chosen with the platform's
 * own directory picker and the copy is written by the Host. When it cannot, the
 * same dialog falls back to a browser download, saying so.
 *
 * @param {object} props - component props.
 * @param {{ name: string, path: string, bytes?: number }} props.entry - the source.
 * @param {boolean} props.canWrite - whether the Host can write to disk.
 * @param {boolean} props.busy - true while the request is in flight.
 * @param {(directory: string) => Promise<string | null>} props.pickDirectory - native picker.
 * @param {(name: string, directory: string | null) => void} props.onConfirm - accept.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function SaveAsDialog({ entry, canWrite, busy, pickDirectory, onConfirm, onCancel, t }) {
  const [name, setName] = useState(entry.name)
  const [directory, setDirectory] = useState(entry.suggestedDirectory ?? '')
  const [error, setError] = useState(null)
  const [picking, setPicking] = useState(false)
  /** The directory picker's own deadline, so a dialog that never opens cannot
   * leave the button spinning forever. */
  const pickTimeout = useRef(null)

  const choose = useCallback(async () => {
    setPicking(true)
    setError(null)
    // Race the host dialog against a deadline. The native chooser is a real OS
    // window; on a headless or focus-starved host it may never come back, and
    // waiting forever looks exactly like "the button does nothing".
    const outcome = await Promise.race([
      Promise.resolve()
        .then(() => pickDirectory(entry.name))
        .then((value) => ({ kind: 'picked', value }))
        .catch((thrown) => ({ kind: 'failed', message: String(thrown?.message ?? thrown) })),
      new Promise((resolve) => {
        pickTimeout.current = setTimeout(() => resolve({ kind: 'timeout' }), 30_000)
      }),
    ])
    if (pickTimeout.current !== null) {
      clearTimeout(pickTimeout.current)
      pickTimeout.current = null
    }
    setPicking(false)
    if (outcome.kind === 'picked' && typeof outcome.value === 'string' && outcome.value !== '') {
      setDirectory(outcome.value)
      return
    }
    if (outcome.kind === 'timeout') {
      setError(t('dialog.saveAs.pickerTimeout'))
      return
    }
    if (outcome.kind === 'failed') {
      setError(t('dialog.saveAs.pickerFailed', { message: outcome.message }))
      return
    }
    // A null answer means the host has no picker (or the user cancelled).
    setError(t('dialog.saveAs.pickerUnavailable'))
  }, [entry.name, pickDirectory, t])

  // Clear the deadline when the dialog closes so no timer outlives it.
  useEffect(() => () => {
    if (pickTimeout.current !== null) clearTimeout(pickTimeout.current)
  }, [])

  const submit = useCallback(() => {
    const trimmed = name.trim()
    if (trimmed === '') {
      setError(t('error.empty'))
      return
    }
    // An empty destination means "same folder as the source", which the Host
    // resolves itself.
    const target = directory.trim() === '' ? null : directory.trim()
    setError(null)
    onConfirm(trimmed, target)
  }, [directory, name, onConfirm, t])

  const oversized = typeof entry.bytes === 'number' && entry.bytes > 32 * 1024 * 1024

  return jsx(Dialog, {
    title: t('dialog.saveAs.title'),
    onCancel,
    children: [
      jsx('div', {
        key: 'name',
        className: 'dfx-dialog-field',
        children: [
          jsx('label', { key: 'label', className: 'dfx-dialog-label', children: t('dialog.saveAs.name') }),
          jsx('input', {
            key: 'input',
            className: 'dfx-input',
            value: name,
            'data-invalid': error === null ? undefined : 'true',
            disabled: busy,
            onChange: (event) => {
              setName(event.target.value)
              setError(null)
            },
            onKeyDown: (event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                submit()
              }
            },
          }),
        ],
      }),
      canWrite
        ? jsx('div', {
          key: 'directory',
          className: 'dfx-dialog-field',
          children: [
            jsx('label', { key: 'label', className: 'dfx-dialog-label', children: t('dialog.saveAs.directory') }),
            jsx('div', {
              key: 'row',
              className: 'dfx-dialog-row',
              children: [
                // The destination is a real editable field, not a read-only
                // mirror: typing a path always works, so the dialog remains
                // usable even when the host's directory dialog does not appear.
                jsx('input', {
                  key: 'input',
                  className: 'dfx-input',
                  value: directory,
                  disabled: busy,
                  placeholder: t('dialog.saveAs.directoryPlaceholder'),
                  onChange: (event) => {
                    setDirectory(event.target.value)
                    setError(null)
                  },
                }),
                jsx('button', {
                  key: 'choose',
                  type: 'button',
                  className: 'dfx-button',
                  disabled: busy || picking,
                  onClick: choose,
                  children: picking ? t('dialog.saveAs.choosing') : t('dialog.saveAs.choose'),
                }),
              ],
            }),
          ],
        })
        : jsx('p', {
          key: 'hint',
          className: 'dfx-dialog-body',
          children: t('dialog.saveAs.downloadHint'),
        }),
      oversized
        ? jsx('p', {
          key: 'size',
          className: 'dfx-dialog-body',
          children: t('dialog.saveAs.tooLarge', { size: formatBytes(entry.bytes) }),
        })
        : null,
      jsx('div', { key: 'error', className: 'dfx-dialog-hint', children: error ?? '' }),
    ],
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'confirm',
        type: 'button',
        className: 'dfx-button',
        'data-primary': 'true',
        disabled: busy || (canWrite && directory === null),
        onClick: submit,
        children: canWrite ? t('dialog.saveAs.confirm') : t('dialog.saveAs.download'),
      }),
    ],
  })
}

/**
 * One confirmation for a cross-folder transfer, used in both directions.
 *
 * `copyTo` and `pasteFrom` differ only in where the source list comes from and
 * which route runs, so they share one dialog rather than two near-identical
 * ones. Everything the user needs before an irreversible-ish write is here: how
 * many entries, where they come from, where they are going, and what happens on
 * a name clash.
 *
 * Two details are deliberate:
 *
 *  - the collision choice defaults to **keep both** (`rename`), which is what a
 *    file manager's paste does. Overwriting is never the default, because the
 *    default must not be the destructive option;
 *  - the destination stays an editable field even when the host has a native
 *    folder picker, exactly like the save-as dialog, so the dialog still works
 *    when the OS dialog fails to appear.
 *
 * @param {object} props - component props.
 * @param {'copyTo' | 'pasteFrom'} props.direction - which transfer this is.
 * @param {readonly { path: string, name: string, kind: string }[]} props.sources - the entries being transferred.
 * @param {string} props.destination - the destination folder, initially empty for copyTo.
 * @param {boolean} props.canPick - whether the host has a native folder picker.
 * @param {boolean} props.busy - true while the request is in flight.
 * @param {string | null} props.error - a Host refusal to show.
 * @param {(destination: string, collision: string) => void} props.onConfirm - accept.
 * @param {(suggestedName?: string) => Promise<string | null>} props.pickDirectory - native picker.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function TransferDialog({
  direction,
  sources,
  destination: initialDestination,
  canPick,
  busy,
  error,
  onConfirm,
  pickDirectory,
  onCancel,
  t,
}) {
  const isCopy = direction === 'copyTo'
  const [destination, setDestination] = useState(initialDestination ?? '')
  const [collision, setCollision] = useState('rename')
  const [localError, setLocalError] = useState(null)
  const [picking, setPicking] = useState(false)
  /** The picker's own deadline, so a dialog that never appears cannot leave the
   * button spinning forever. Same reasoning as the save-as dialog. */
  const pickTimeout = useRef(null)

  useEffect(() => () => {
    if (pickTimeout.current !== null) clearTimeout(pickTimeout.current)
  }, [])

  const choose = useCallback(async () => {
    setPicking(true)
    setLocalError(null)
    const outcome = await Promise.race([
      Promise.resolve()
        .then(() => pickDirectory())
        .then((value) => ({ kind: 'picked', value }))
        .catch((thrown) => ({ kind: 'failed', message: String(thrown?.message ?? thrown) })),
      new Promise((resolve) => {
        pickTimeout.current = setTimeout(() => resolve({ kind: 'timeout' }), 30_000)
      }),
    ])
    if (pickTimeout.current !== null) {
      clearTimeout(pickTimeout.current)
      pickTimeout.current = null
    }
    setPicking(false)
    if (outcome.kind === 'picked' && typeof outcome.value === 'string' && outcome.value !== '') {
      setDestination(outcome.value)
      return
    }
    if (outcome.kind === 'timeout') {
      setLocalError(t('dialog.transfer.pickerTimeout'))
      return
    }
    if (outcome.kind === 'failed') {
      setLocalError(t('dialog.transfer.pickerFailed', { message: outcome.message }))
      return
    }
    setLocalError(t('dialog.transfer.pickerUnavailable'))
  }, [pickDirectory, t])

  const submit = useCallback(() => {
    const target = destination.trim()
    // Both directions need a destination. A transfer to nowhere has no meaning,
    // and letting the Host guess would be worse than asking the user to name it.
    if (target === '') {
      setLocalError(t('dialog.transfer.destinationRequired'))
      return
    }
    setLocalError(null)
    onConfirm(target, collision)
  }, [collision, destination, onConfirm, t])

  const count = sources.length
  const only = count === 1 ? sources[0] : undefined
  const bodyKey = isCopy
    ? (only === undefined ? 'dialog.transfer.body.copyTo' : 'dialog.transfer.body.copyToOne')
    : (only === undefined ? 'dialog.transfer.body.pasteFrom' : 'dialog.transfer.body.pasteFromOne')
  const bodyVars = only === undefined ? { count: String(count) } : { name: only.name }
  const shown = localError ?? error

  /**
   * One radio row of the collision group.
   *
   * @param {string} value - the collision mode this row selects.
   * @param {string} labelKey - its copy.
   * @returns {unknown} the row.
   */
  const collisionRow = (value, labelKey) => jsx('label', {
    key: value,
    className: 'dfx-transfer-radio',
    'data-dfx-collision': value,
    children: [
      jsx('input', {
        key: 'input',
        type: 'radio',
        name: 'dfx-transfer-collision',
        value,
        checked: collision === value,
        disabled: busy,
        onChange: () => setCollision(value),
      }),
      jsx('span', { key: 'label', children: t(labelKey) }),
    ],
  })

  const sourceSummary = sources
    .slice(0, 3)
    .map((source) => source.path)
    .join('\n')

  return jsx(Dialog, {
    title: t(isCopy ? 'dialog.transfer.title.copyTo' : 'dialog.transfer.title.pasteFrom'),
    onCancel,
    children: [
      jsx('p', {
        key: 'body',
        className: 'dfx-dialog-body',
        children: t(bodyKey, bodyVars),
      }),
      jsx('div', {
        key: 'source',
        className: 'dfx-dialog-field',
        children: [
          jsx('span', { key: 'label', className: 'dfx-dialog-label', children: t('dialog.transfer.source') }),
          jsx('code', {
            key: 'value',
            className: 'dfx-dialog-path',
            'data-dfx-transfer-source': 'true',
            children: count > 3 ? `${sourceSummary}\n…` : sourceSummary,
          }),
        ],
      }),
      jsx('div', {
        key: 'destination',
        className: 'dfx-dialog-field',
        children: [
          jsx('label', {
            key: 'label',
            className: 'dfx-dialog-label',
            children: t('dialog.transfer.destination'),
          }),
          canPick
            ? jsx('div', {
              key: 'row',
              className: 'dfx-dialog-row',
              children: [
                // Editable even with a native picker: typing always works, so the
                // dialog survives a host whose folder dialog never appears.
                jsx('input', {
                  key: 'input',
                  className: 'dfx-input',
                  value: destination,
                  disabled: busy,
                  placeholder: t('dialog.transfer.destinationPlaceholder'),
                  'aria-label': t('dialog.transfer.destination'),
                  'data-dfx-transfer-destination': 'true',
                  onChange: (event) => {
                    setDestination(event.target.value)
                    setLocalError(null)
                  },
                  // Enter submits, so a typed path needs no mouse trip.
                  onKeyDown: (event) => {
                    if (event.key !== 'Enter') return
                    event.preventDefault()
                    submit()
                  },
                }),
                jsx('button', {
                  key: 'choose',
                  type: 'button',
                  className: 'dfx-button',
                  disabled: busy || picking,
                  'data-dfx-transfer-choose': 'true',
                  onClick: choose,
                  children: picking ? t('dialog.transfer.choosing') : t('dialog.transfer.choose'),
                }),
              ],
            })
            : jsx('input', {
              key: 'input',
              className: 'dfx-input',
              value: destination,
              disabled: busy,
              placeholder: t('dialog.transfer.destinationPlaceholder'),
              'aria-label': t('dialog.transfer.destination'),
              'data-dfx-transfer-destination': 'true',
              onChange: (event) => {
                setDestination(event.target.value)
                setLocalError(null)
              },
              onKeyDown: (event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                submit()
              },
            }),
        ],
      }),
      jsx('fieldset', {
        key: 'collision',
        className: 'dfx-dialog-field dfx-transfer-collisions',
        children: [
          jsx('legend', { key: 'legend', className: 'dfx-dialog-label', children: t('dialog.transfer.collision') }),
          collisionRow('rename', 'dialog.transfer.collisionRename'),
          collisionRow('overwrite', 'dialog.transfer.collisionOverwrite'),
          collisionRow('skip', 'dialog.transfer.collisionSkip'),
        ],
      }),
      jsx('div', {
        key: 'error',
        className: 'dfx-dialog-hint',
        'data-dfx-transfer-error': 'true',
        children: shown ?? '',
      }),
    ],
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'confirm',
        type: 'button',
        className: 'dfx-button',
        'data-primary': 'true',
        'data-dfx-transfer-confirm': 'true',
        disabled: busy,
        onClick: submit,
        children: busy
          ? t('dialog.transfer.working')
          : t(isCopy ? 'dialog.transfer.confirmCopy' : 'dialog.transfer.confirmPaste'),
      }),
    ],
  })
}

/**
 * A confirmation for replacing an existing file at the save-as destination.
 *
 * @param {object} props - component props.
 * @param {string} props.name - the clashing file name.
 * @param {boolean} props.busy - true while the request is in flight.
 * @param {() => void} props.onConfirm - accept.
 * @param {() => void} props.onCancel - dismiss.
 * @param {(key: string, vars?: object) => string} props.t - translate.
 * @returns {unknown} the dialog.
 */
export function OverwriteDialog({ name, busy, onConfirm, onCancel, t }) {
  return jsx(Dialog, {
    title: t('dialog.saveAs.title'),
    onCancel,
    children: jsx('p', {
      key: 'body',
      className: 'dfx-dialog-body',
      'data-danger': 'true',
      children: t('dialog.saveAs.overwrite', { name }),
    }),
    actions: [
      jsx('button', {
        key: 'cancel',
        type: 'button',
        className: 'dfx-button',
        disabled: busy,
        onClick: onCancel,
        children: t('dialog.cancel'),
      }),
      jsx('button', {
        key: 'confirm',
        type: 'button',
        className: 'dfx-button',
        'data-danger': 'true',
        disabled: busy,
        onClick: onConfirm,
        children: t('dialog.saveAs.confirm'),
      }),
    ],
  })
}
