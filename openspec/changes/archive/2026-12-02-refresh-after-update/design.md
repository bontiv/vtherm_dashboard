# Design

## Context

- The bundle knows its own version at build time (`DASHBOARD_VERSION`, from `__DASHBOARD_VERSION__`, read from `manifest.json`).
- The server returns its version in `dashboard_version` with the answer of `vtherm_dashboard/get_ui_plugins`. `start()` in
  `frontend/src/panel.ts` already compares the two and only calls `console.warn`.
- `start()` runs once per panel element. Home Assistant creates a new panel element each time the user opens the dashboard, but a
  panel that stays open through a restart of Home Assistant never runs `start()` again.
- The URL of the panel module and of the native plugins carry `?v=<version>`, the shared chunks have a hash in their name, and the
  static path is registered with `cache_headers=False`. A plain `location.reload()` therefore loads the new files: there is no
  cache to purge.
- Home Assistant shows a toast when an element of the page fires the `hass-notification` event (`bubbles`, `composed`) with
  `{ message, action: { text, action }, duration, dismissable, id }`. A `duration` of `-1` keeps the toast until it is closed;
  `id` replaces a toast with the same id instead of stacking a second one (older versions ignore `id`). This is what the former
  HACS frontend did with "[HACS] You need to reload your browser".
- After a restart, the WebSocket connection is ready before the custom integrations are set up: a command of the dashboard sent at
  that moment can fail with `unknown_command`. `hass.config.state` becomes `RUNNING` once Home Assistant has started.

## Goals / Non-Goals

**Goals:**

- Detect the difference of versions at start and after each reconnection, and announce it through the toast of Home Assistant.
- Keep the logic in a small module that the tests drive without a real Home Assistant.

**Non-Goals:**

- Reloading the page automatically, or blocking the dashboard while the versions differ.
- Purging the service worker or the Cache Storage: the URLs already change with the version.
- Detecting the updates of third-party plugins: their URL and their version are theirs.
- Any change to the Python integration.

## Decisions

### A module `frontend/src/update-notice.ts`

It exports a function that compares a server version with `DASHBOARD_VERSION` and, when they differ and this version was not
announced yet in the page, fires `hass-notification` from a given element. The set of announced versions lives at module level:
the module is evaluated once per page, so it survives the panel elements that Home Assistant destroys and creates again
(requirement "Update announced once per page"). The reload function is injectable, `location.reload()` by default, so that the
tests check the action without leaving the page. A reset function is exported for the tests only.

The toast is `{ id: "vtherm-dashboard-update", message, action: { text, action: reload }, duration: -1, dismissable: true }`. The
message and the action text come from the shell catalog (`update.available`, with the version as argument, and `update.reload`),
translated in the language of the user like the other strings of the shell.

*Alternative considered*: an alert inside the panel, like the banner of the development mode. Rejected by the user: the native
toast is what Home Assistant and HACS use for this, and it does not take space in the pages.

### Check at start

`start()` replaces the `console.warn` by a call to the module with `list.dashboard_version`. The plugins are loaded as before: the
dashboard is not blocked (requirement "No forced reload after an update").

### Check after a reconnection

When the panel is connected and has a `hass`, it adds a listener on the `ready` event of `hass.connection`, and removes it in
`disconnectedCallback`. A `ready` event marks a check as pending. The pending check runs on the next `hass` where
`hass.config.state` is `RUNNING` (at once when it already is): it calls `fetchPluginList` without development entries, since only
the version is read, and gives `dashboard_version` to the module. A failure of the call is ignored: the next reconnection, or the
next opening of the panel, checks again.

The `Hass` type of the SDK does not describe `connection` nor `config.state`; the panel reads them through a narrow local type and
does nothing when they are missing, as in the tests that give a fake `hass` without them.

*Alternatives considered*:
- Calling the command at once on `ready`, with retries until it answers: it would poll during the start of Home Assistant.
  Waiting for `RUNNING` needs no timer.
- Reading the version from `?v=` in the `module_url` of the panel in `hass.panels`: no WebSocket call, but it relies on the
  internal structure of the panel config of Home Assistant (`_panel_custom`). The command of the dashboard is ours and already
  returns the version.
- A new WebSocket command that returns only the version: `get_ui_plugins` already returns it and is cheap; a new command would
  need a change of the integration for no gain.

## Risks / Trade-offs

- [The old bundle keeps running and imports the native plugins of the new version, whose chunks load a second copy of `lit` and
  of the SDK] → The dashboard is not blocked, by choice of the user. The toast tells the user at once, and a reload fixes it. The
  toast does not hide until it is closed.
- [Older versions of Home Assistant ignore `id`, so two toasts could stack] → The module announces a version once per page, so
  the same toast is not fired twice.
- [A reconnection that happens while Home Assistant is already `RUNNING`, for example a network loss, triggers a call] → One call
  of `get_ui_plugins` per reconnection, which the server computes in a few milliseconds.
- [The toast is fired while the user is on another page of Home Assistant] → The listener exists only while the panel is
  attached; a panel opened later checks in `start()`.

## Migration Plan

Nothing to migrate. The first release that contains this change announces the next updates; the update to this release itself is
still announced only in the console by the old bundle.
