# Proposal

## Why

When the Home Assistant tab has been hidden for 5 minutes, or the screen is turned off, the frontend of Home Assistant suspends its
websocket (`suspendWhenHidden`, the "Suspend background connections" setting of the user profile). If the dashboard loads its plugins at
that moment, the call fails with `Connection lost` and the panel stays on "The plugins could not be loaded: Connection lost" until the
page is reloaded, even after the connection is back (issue #66). The panel loads the plugins only once, and its handler of the `ready`
event of the connection only compares the versions.

## What Changes

- A load of the plugins that fails because the connection to Home Assistant is lost no longer shows the error. The panel shows that it is
  reconnecting to Home Assistant instead.
- The panel loads the plugins again when the connection fires `ready`, once Home Assistant runs (`hass.config.state` is `RUNNING`). After
  a restart, the socket is back before the integration is set up, so `ready` alone is not enough.
- After that load fails again with a lost connection, the panel tries 3 more times, after 2, 4 and 8 s. This covers a call that was sent
  on the old socket just before `ready` fired, since no other `ready` comes.
- When the last attempt fails, the panel shows the error with a **Retry** button, which loads the plugins again.
- Any other error (an error of the server, a timeout of the command, an error of the plugin list) is shown at once, as today, with the same
  **Retry** button.
- The load is never run twice at the same time, and no retry runs once the panel is removed from the page.
- No page reload is ever triggered by the dashboard.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dashboard-panel`: the panel recovers by itself when the plugins could not be loaded because the connection to Home Assistant was lost,
  and offers to retry after a failure.

## Impact

- `frontend/src/panel.ts`: the `start()` flow, its `phase`, the `ready` handler and the render of the loading and error states.
- `frontend/src/errors.ts`: reused as is (`describeError()` already recognizes `Connection lost`, code 3).
- `frontend/src/shell-translations.ts`: new texts in English, French and German (reconnecting, Retry).
- `frontend/test/panel.test.ts`: new tests with a fake connection and fake timers.
- `docs/user/dashboard.md` and `CHANGELOG.md`.
- No change to the SDK, the plugin contract or the WebSocket API: nothing changes for plugins.
