# Proposal

## Why

Issue #25: after an update, the dashboard should offer to reload the page. HACS installs the new version and Home Assistant
restarts, but the browser tab keeps running the previous bundle: the panel element is already defined in the page, so the new
module cannot replace it until the page is reloaded. The panel already notices that the version of its bundle differs from the
version of the server, but it only writes a warning in the browser console, which nobody reads. The user keeps an old dashboard,
which may load the native plugins of the new version next to its own code, without knowing why things look wrong.

## What Changes

- When the version of the bundle that runs in the page differs from the version that the server reports, the dashboard shows the
  native toast of Home Assistant, as HACS did for the cards it updated: a message that names the installed version and a
  **Reload** action. The toast stays until the user reloads or closes it.
- The dashboard never reloads the page by itself and never blocks the user: the pages keep working with the bundle that is loaded.
  The reload is the choice of the user, and the existing guard on unsaved drafts still asks before the page is left.
- The check runs when the panel starts, as today, and again each time the connection to Home Assistant is ready again after it
  was lost, which is what happens when Home Assistant restarts after an update while the dashboard is open.
- A given new version is announced once per page, also when the panel is left and opened again.
- The warning in the browser console is replaced by the toast.
- No change on the server: the WebSocket command `vtherm_dashboard/get_ui_plugins` already returns `dashboard_version`, and the
  URLs of the modules already carry the version, so a normal reload loads the new files.

**BREAKING**: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: a new requirement states that the dashboard offers to reload the page, through the toast of Home Assistant,
  when the version installed on the server differs from the version that runs in the page, at start and after a reconnection,
  without reloading by itself.

## Impact

- `frontend/src/panel.ts`: the comparison of the versions in `start()`, a listener on the `ready` event of the connection, and the
  toast.
- A small module for the check and the toast (for example `frontend/src/update-notice.ts`), so that it can be tested alone.
- `frontend/src/shell-translations.ts`: the message and the action, in English, French and German.
- Tests: `frontend/test/panel.test.ts` and a test of the new module.
- Documentation: `docs/user/dashboard.md`, and the changelog.
- No change to the Python integration, the SDK or the plugin contract.
