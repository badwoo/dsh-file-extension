/**
 * Plugin-owned stylesheet.
 *
 * Every rule mirrors the harness's own primitives rather than inventing a
 * second design language, so the plugin's menu, dialogs and buttons sit in the
 * application as if they shipped with it:
 *
 *  - the menu copies `dsh-client-ui-primitives`' `Menu.module.css`: the same
 *    34px row, 6px/8px cell padding, 13px/20px type, 14px icon column, the same
 *    translucent `--dsw-menu-surface-fill` material with `backdrop-filter`, the
 *    same `--dsw-elevation-prominent` shadow, and 0.5px `--dsw-alias-border-l2`
 *    separators inset by 8px;
 *  - buttons copy `Button.module.css`: transparent by default, the primary
 *    variant filled with `--dsw-alias-button-primary-fill`, the outline variant
 *    a 0.5px inset stroke;
 *  - dialogs use the elevated surface tokens and the `--dsw-radius-lg` corner.
 *
 * Every colour is a `--dsw-*` theme token, so light and dark themes are
 * inherited instead of reimplemented. Class names carry the `dfx-` prefix so
 * nothing collides with host or other plugins' rules.
 *
 * @module dsh-file-extension/client/styles
 */

export const CSS = `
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

/* ── Menu ─────────────────────────────────────────────────────────────────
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

/* ── Dialogs ─────────────────────────────────────────────────────────────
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

/* ── Buttons ─────────────────────────────────────────────────────────────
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

/* ── Toasts ──────────────────────────────────────────────────────────────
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

/* ── Hover "@" button ────────────────────────────────────────────────────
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

/* ── Inline rename editor ────────────────────────────────────────────── */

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

/* ── Update dialog ───────────────────────────────────────────────────────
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

/* ── Transfer dialog ─────────────────────────────────────────────────────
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
`
