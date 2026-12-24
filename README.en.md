# dsh-file-extension (File Operations Extension)

[中文](README.md) | English

Trae-style file actions for the **right Sidebar file tree** of the
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) Web UI and
desktop app: right-click any file for a themed context menu, hover any row for a
one-click **@** button, and delete into the operating system's recycle bin
instead of destroying files. Files and folders copy **both ways** between the
tree and anywhere else on the computer.

> **Status:** verified on dsh `0.3.0-rc.4` (Windows 11, Web and Desktop). See
> [Compatibility](#compatibility).

## What the menu looks like

```
┌───────────────────────────────────┐
│ 🔍  Reveal in File Manager        │
│ @   Add to Conversation           │
│ ↗   Open in New Tab               │
│ ⬇   Save As…                      │
│───────────────────────────────────│
│ ⧉   Copy To…                      │
│ ⧉   Copy Files                    │
│───────────────────────────────────│
│ ⧉   Copy Absolute Path            │
│ ⧉   Copy Relative Path            │
│───────────────────────────────────│
│ ✎   Rename                        │
│ 🗑  Delete                        │
└───────────────────────────────────┘
```

Drawn with the harness theme tokens, so it follows light and dark themes.
Directory rows show the same menu minus **Add to Conversation**, **Open in New
Tab**, and **Save As**, plus **New File**, **New Folder**, and **Paste Here**.

---

## Table of contents

- [What it does](#what-it-does)
- [Install](#install)
- [Uninstall](#uninstall)
- [Compatibility](#compatibility)
- [Web vs. desktop behaviour](#web-vs-desktop-behaviour)
- [Known limitations](#known-limitations)
- [How it is wired](#how-it-is-wired)
- [Development](#development)
- [Verification checklist](#verification-checklist)
- [License](#license)

---

## What it does

### File context menu

Right-click any file in the right Sidebar's file tree. The plugin draws its own
menu — never the native one — using the harness theme tokens, so it matches the
active light or dark theme.

| Row | What it does |
|---|---|
| **Reveal in File Manager** | Selects the file in Finder / Explorer / the desktop file manager. Greyed out with a tooltip when the host cannot open one. |
| **Add to Conversation** | Inserts `@path` at the composer caret without replacing the existing draft. Paths with spaces use the quoted `@"path"` form. |
| **Open in New Tab** | Opens the file in a new right-panel preview tab. |
| **Save As…** | Writes a copy under a new name and folder. Defaults to `name-copy.ext` / `名称-副本.ext`. Never modifies the source. Asks before overwriting. |
| **Copy Absolute Path** | Copies the full path, with a toast. |
| **Copy Relative Path** | Copies the workspace-relative path, with a toast. |
| **Copy To…** | Copies the file — or a **whole folder** — to anywhere on the computer. A native folder dialog picks the destination, then a copy is written. Name collisions keep **both** by default (`name (2).ext`); overwrite and skip are also offered. |
| **Copy Files** | Puts the entry on the **operating system clipboard** as a real file drop list (`CF_HDROP`, not text), so it can be pasted straight into Explorer / Finder. |
| **Paste Here** | Copies files or folders from the **operating system clipboard** into this directory. Greyed out when the clipboard holds no files. Keeps both on collision by default; never overwrites silently. |
| **Rename** | Inline editor over the row, with the file stem selected. `Enter` commits, `Esc` cancels, clicking away cancels. |
| **Delete** | **Moves the file to the operating system's recycle bin** and says so. Only falls back to permanent deletion — with a red warning — when the host has no reachable recycle bin. |

Menu behaviour: closes on outside click and on `Esc`, navigates with
`↑`/`↓`/`Home`/`End`, skips disabled rows, and flips itself back inside the
viewport at every edge.

### Hover `@` button

Hovering any file row reveals a small `@` button at its right edge, with an
"Add to conversation" tooltip. It is positioned over the row rather than
inserted into it, so long file names keep their ellipsis and the row does not
reflow. Clicking it is identical to the menu's **Add to Conversation**.

### Directory rows

Directories get **Reveal**, **New File**, **New Folder**, **Copy To…**,
**Copy Files**, **Paste Here**, **Copy Absolute Path**, **Copy Relative Path**,
**Rename**, and **Delete Folder**. Deleting a folder says that the whole folder
is moved to the recycle bin and asks for confirmation first.

### Two-way copy with the rest of the computer

The tree and anywhere else on the machine can move files in both directions:

| Direction | Menu row | How it works |
|---|---|---|
| Tree → a chosen folder | **Copy To…** | Native folder dialog picks the target, then a recursive copy (whole folders included) |
| Tree → system clipboard | **Copy Files** | Writes a **file drop list** to the OS clipboard, pasteable in Explorer / Finder |
| System clipboard → tree | **Paste Here** | Reads the clipboard's file list and copies it recursively into this directory |

Three rules are worth stating, because they are what stop this from becoming a
read-write back door:

1. **Copy To… sources stay inside the workspace.** The route can never be used to
   read a file the page was not already allowed to read. The destination is
   free-form — that is the feature.
2. **Paste Here destinations stay inside the workspace.** The page cannot use it
   to write outside the workspace. Sources come from what the user themselves put
   on the clipboard.
3. **Loopback only.** All four clipboard/transfer routes require the request to
   come from the host machine itself (the same rule the in-place update already
   used). The clipboard is a **machine-wide** resource, not a workspace one: a
   remote browser session should be able to neither inspect it nor trigger a
   copy. `clipboard-read` additionally **strips the plain-text flavour** and
   returns only the file list, so the route cannot double as a way to read
   arbitrary clipboard text.

Collisions keep **both** by default (`name (2).ext`), matching a file manager,
and never overwrite silently; overwrite and skip are explicit choices. Partial
success is a normal outcome: skipped entries are reported one by one (vanished,
locked, over the size cap, name skipped), and the UI says "copied N, skipped M"
rather than claiming everything worked.

### Everything else

- Every mutation leaves the tree consistent: the file tree refreshes itself
  through its own directory watches, and deleting a file that is currently
  previewed closes that preview tab.
- All copy is bilingual (English / 简体中文) and follows the harness locale
  service.
- Unloading or hot-reloading the plugin removes its menu, button, dialogs,
  stylesheet, document listeners, `MutationObserver`, and slot registrations.

---

## Install

```bash
dsh plugin --profile web add github:Huziyang520/dsh-file-extension
```

Then restart the harness and hard-refresh the browser (`Ctrl+Shift+R`).

**Desktop app:** the desktop profile is managed by the Electron application and
`dsh plugin --profile desktop` refuses to touch it. Install through
**Settings → Plugins → Add** in the app, or add the package to the desktop
profile's `package.json` and `dsh.profile.bundles` and restart the app.

### From a local checkout

```bash
git clone https://github.com/Huziyang520/dsh-file-extension.git
cd dsh-file-extension
dsh plugin --profile web add "$(pwd)"
```

`lib/` is committed, so no build step is required to install.

---

## Uninstall

```bash
dsh plugin --profile web remove dsh-file-extension
```

Restart the harness and hard-refresh the browser. Nothing is left behind: no
routes, no stylesheet tag, no listeners. To confirm, check that
`document.querySelector('style[data-plugin="dsh-file-extension"]')` is `null` and
that `/api/dsh-file-extension/capabilities` returns `404`.

---

## Compatibility

| dsh version | Desktop (Electron) | Web | Notes |
|---|---|---|---|
| `0.3.0-rc.4` | ✅ verified | ✅ verified | Windows 11; this release's target, tested on a live instance |
| `0.2.2-rc.1` | ✅ verified | ✅ verified | the previous generation's target, browser E2E fully green |
| `0.2.1-rc.2` | ✅ verified | ✅ verified | an earlier target |
| other `0.2.x` | ⚠️ expected | ⚠️ expected | Depends on the `data-files-*` row attributes below |

The plugin reads three attributes from the official UI. If a future dsh release
renames them, the menu and hover button go quiet rather than erroring, and the
fix is a one-line change in `src/client/controller.js`:

| Attribute | Owner | Used for |
|---|---|---|
| `data-files-entry` | `dsh-client-ui-sidebar-files` | `file` / `directory` / `other` |
| `data-files-path` | `dsh-client-ui-sidebar-files` | the row's absolute path |
| `data-sidebar-right-session` | `dsh-client-ui-sidebar-right` | which Session the panel shows |

The root blank area and the root path use two more attributes on the tree
container, likewise stable: `data-files-state="tree"`, `data-files-root`, and
`data-files-body`.

> **What `0.2.2` changed:** it removed the tree's header row (and with it
> `data-path-label`), and added an official `contextMenus` service. The plugin
> never depended on the header — the root path comes from the container — so it
> is unaffected. The new service is an optional alternative path; the plugin
> still draws its own menu, because that keeps it free of a hard dependency on a
> service that does not exist in `0.2.1`.

---

## Web vs. desktop behaviour

The plugin runs in the browser, but every filesystem operation runs on the
**host machine** through `/api/dsh-file-extension/*` routes. So "can it reveal /
save / trash" depends on the host, not on the browser.

| Feature | Desktop app | Web (host on the same machine) | Web (host elsewhere) |
|---|---|---|---|
| Reveal in File Manager | ✅ native | ✅ via the host's desktop opener | ❌ greyed out with a tooltip |
| Add to Conversation | ✅ | ✅ | ✅ |
| Open in New Tab | ✅ | ✅ | ✅ |
| Save As | ✅ native folder picker + Host write | ✅ native folder picker + Host write | ⬇️ falls back to a browser download (bounded at 32 MiB, with a size warning) |
| Copy paths | ✅ | ✅ | ✅ |
| Rename | ✅ Host filesystem | ✅ Host filesystem | ✅ Host filesystem |
| Delete | ♻️ recycle bin | ♻️ recycle bin | ♻️ depends on the host OS |

The **Save As** dialog is drawn by the plugin: both the file name and the
**destination folder** are editable fields, and the **Choose…** button calls the
host's own directory dialog (the native folder chooser on desktop). When that
dialog does not answer — it opened behind the window, or the host is a plain Web
deployment — the button immediately shows "Waiting for the host…" and explains
itself after 30 seconds; typing a folder path always works, and an empty folder
saves beside the original. Save As therefore stays usable even when the host
dialog is not.

### Recycle bin by platform

| Platform | Implementation | Verified |
|---|---|---|
| Windows | `Microsoft.VisualBasic.FileIO.FileSystem` with `SendToRecycleBin` via PowerShell | ✅ file and folder both confirmed present in `D:\$Recycle.Bin` |
| macOS | `trash` CLI when installed, else a Finder AppleScript | not tested on this machine |
| Linux | FreeDesktop Trash spec (`~/.local/share/Trash` with `.trashinfo`) | not tested on this machine |

When the recycle bin is genuinely unreachable, the plugin **does not silently
delete**. It re-opens the confirmation with the red warning
"This action permanently deletes the file and cannot be undone." and requires a
second explicit confirmation.

---

## Known limitations

1. **DOM coupling.** dsh has no row-level extension point for the file tree, so
   the plugin attaches to the row attributes listed under
   [Compatibility](#compatibility). This is the only coupling, and it is
   deliberately narrow.
2. **Inline rename is an overlay.** The editor is absolutely positioned over the
   row (the official row cannot host an injected component). It follows the row
   through scroll and refresh, and closes if the row disappears.
3. **Host-side recycle bin.** Deletion happens on the machine running the host
   process, not the machine running the browser.
4. **Browser download cap.** The download fallback refuses files above 32 MiB by
   default (`maxDownloadBytes` in the plugin config).
5. **Reveal needs the `desktopFiles` Remote.** The plugin asks the host through
   `remote.desktopFiles.canOpen()` and `remote.desktopFiles.open({ action: 'reveal' })`.
   If a deployment has no desktop carrier (`canOpen` missing or `false`), the
   reveal row stays disabled.

   > An earlier version called `remote.session.openWorkspacePath`, which no longer
   > exists on the Session Remote (it exposes only `session/*` verbs). The call was
   > always refused, so that menu row was permanently disabled — the actual reason
   > "Reveal in File Manager" never worked.
6. **Two files can race.** The Host refuses to overwrite an existing target, but
   a file created between the check and the write can still be replaced by the
   OS-level copy. This is the same window every save dialog has.
7. **The update check needs to reach GitHub.** Behind a TLS-intercepting proxy
   (common on corporate networks) Node's built-in CA bundle may not be able to
   verify `api.github.com`. The plugin then **retries once against the operating
   system trust store** — still verifying, never disabling verification — so on a
   machine whose OS trusts the proxy's root certificate it usually works with no
   extra configuration. Only when the OS trust store rejects it too does the check
   report a readable failure (no crash, no silence); setting `NODE_EXTRA_CA_CERTS`
   to the corporate root certificate fixes that.

   > **A failed check is never "you are up to date."** This was a real defect: the
   > failure response hard-coded `hasUpdate: false`, so the dialog said "you are
   > on the latest release" — turning "unknown" into "nothing to install" and
   > hiding the very failure the user needed to see. Failures now return
   > `hasUpdate: null` / `checked: false`, and the dialog states that the check
   > could not be completed, together with the reason.
8. **In-place update depends on the deployment.** The update is delegated to the
   Harness's `pluginManager`; when it is unavailable or refuses (hot reload active,
   package files locked by the process), the dialog shows a copyable command
   rather than claiming success.
9. **Anonymous GitHub API rate limit.** The check uses the public GitHub API,
   which allows 60 requests/hour per egress IP without a token. Repeated
   "check again" clicks can hit that limit; the dialog then says
   "GitHub refused the request (HTTP 403) — the API rate limit was reached, try
   again later" instead of treating it as up to date.

---

## How it is wired

### Bundle patch

`cordis.patch.yml` inserts one loader row:

```yaml
- insert:
    - id: dsh-file-extension
      name: dsh-file-extension
```

`package.json` points at it with `dsh.bundle.patch`, so
`dsh plugin add` installs the dependency **and** registers the row in one step.

### package.json fields that matter

| Field | Value | Why |
|---|---|---|
| `exports["."]` | `./lib/index.js` | the loader `import()`s the package root for the Host half |
| `exports["./client"]` | `./lib/client.js` | the browser module system serves this bundle |
| `dsh.bundle.patch` | `./cordis.patch.yml` | makes the package a bundle |
| `dsh.client.platform` | `web` | it is a browser plugin |
| `dsh.client.immediately` | `true` | load it at boot, not on first use |
| `dsh.client.inject` | slots, sidebar-right, conversation, locale, remotes, session-controller | activation ordering only |
| `files` | `lib/`, patch, locale, icon, README, LICENSE | keeps the published tarball small |
| `peerDependencies` | all `@deepseek-ai/*` and `react` | nothing is bundled twice |

### Loader registration location

The row lands in the profile's `cordis.patch.yml`-composed tree. Verify with:

```bash
dsh --profile web --dump-config | grep -A2 "dsh-file-extension"
```

### Runtime pieces

| Piece | Where | Lifetime |
|---|---|---|
| Host routes `/api/dsh-file-extension/*` | `ctx.webServer.register` inside `ctx.effect` | removed on unload |
| Context menu, dialogs, toasts | `shell.overlay` slot | removed on unload |
| Composer `inputActions` capture | `conversation.input.dock` slot | removed on unload |
| Row listeners + `MutationObserver` | `document`, inside `ctx.effect` | removed on unload |
| Stylesheet | one `<style data-plugin="dsh-file-extension">` | removed on unload |
| Locale dictionaries | `ctx.locale.register` | removed on unload |

Routes do **not** authenticate themselves: a registration that omits `auth`
defaults to the web server's `required` policy, decided by the
`webserver/authorize` chain (the Connection plugin's credential verifier), and the
server answers `401`/`403` itself otherwise. Plugin routes are therefore exactly
as protected as official ones, without duplicating authentication.

> An earlier version called `ctx.connection.requestRejection(req)`. That method
> no longer exists on the Connection service, so the call threw and the plugin's
> own catch-all turned it into `403` — every plugin route failed constantly
> (menu actions and the update check included). It now relies on the server's
> default admission policy instead.

---

## Development

```bash
npm install          # esbuild only
node build.mjs       # src/ -> lib/
```

`src/host/` is a normal ES module. `src/client/` is bundled to CommonJS and
wrapped in `window.__ModuleLoader__.load({ id, factory })`, because the browser
module system only registers factories. `react` and the platform module table are
left external.

### Layout

```
src/host/
  index.js       apply(), Config, HTTP routes (admission left to the web server)
  contract.js    shared codes, name validation, copy-name helper
  fsops.js       stat / rename / remove / copy / download
  update.js      update check (repository read from the manifest, with release /
                 tag / manifest fallback), applying through pluginManager
  trash.js       per-platform recycle bin + permanent fallback
src/client/
  index.js       inject, apply, slot registration, service wiring
  actions.js     controller: store + Host calls + sidebar/composer actions
  controller.js  DOM binding: row discovery, event delegation, observers
  overlay.jsx    overlay root: hover button, inline rename, toast stack
  menu.jsx       context menu with keyboard navigation and edge flipping
  dialogs.jsx    delete / rename / save-as / overwrite dialogs
  icons.jsx      inline SVG icons
  locales.js     English + Chinese copy
  styles.js      theme-token CSS
```

### Tests

Both suites drive the real thing and need a running instance:

```bash
# Browser: loads the page, right-clicks a real row, drives every dialog.
$env:DSH_TEST_URL="http://127.0.0.1:PORT/?token=..."
$env:DSH_TEST_CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"
node tests/smoke.mjs

# Filesystem: renames, copies, and deletes real files, then confirms the
# deleted ones are actually in the OS recycle bin.
$env:DSH_TEST_BASE="http://127.0.0.1:PORT"
$env:DSH_TEST_TOKEN="..."
$env:DSH_TEST_WORKSPACE="D:\path\to\workspace"
$env:DSH_TEST_SESSION="session-..."
node tests/operations.mjs
```

---

**Residue check after uninstalling:**

```js
// In the browser console, after removing the plugin and refreshing:
document.querySelector('style[data-plugin="dsh-file-extension"]')  // null
document.querySelectorAll('.dfx-menu, .dfx-row-at, .dfx-dialog').length // 0
```

```bash
curl -i http://127.0.0.1:PORT/api/dsh-file-extension/capabilities   # 404
```

---

## License

[MIT](LICENSE)
