# Tasks

## 1. Load flow of the panel

- [x] 1.1 In `frontend/src/panel.ts`, add the phase `reconnecting` to `phase`, and split `start()` into a private `load(hass)` that runs one attempt (language, `bootstrap()`, session, thermostats) and a `requestLoad()` that runs it only when no load runs, the panel is connected to the page and `phase` is not `ready`; the first opening calls `requestLoad()` instead of `start()`; verify `npm run typecheck` passes and the existing tests of `frontend/test/panel.test.ts` still pass
- [x] 1.2 Classify a failed load with `describeError()`: a lost connection sets `phase = "reconnecting"` and a pending load, any other error sets `phase = "error"` with `failure` at once; verify with a test of `frontend/test/panel.test.ts` where the plugin list rejects with `{ code: 3, message: "Connection lost" }` (phase `reconnecting`, no error alert) and another where it rejects with another error (error alert shown at once)
- [x] 1.3 Run the pending load when the connection fires `ready`, once `hass.config.state` is `RUNNING` (or unknown), reusing `onConnectionReady` and the `updated()` path of `checkPendingUpdate()`; verify with a test that fires `ready` on a fake connection: with `config.state` `NOT_RUNNING` nothing is loaded, then with `RUNNING` the plugins load and `phase` is `ready`
- [x] 1.4 After a load that ran after `ready` fails again with a lost connection, schedule attempts after 2, 4 and 8 s through `requestLoad()`, stop at the first success, and set `phase = "error"` after the third failure; keep the timer in one field and clear it on success, on **Retry** and in `disconnectedCallback()`; verify with fake timers (`vi.useFakeTimers()`): the number of calls to `vtherm_dashboard/get_ui_plugins` at 2, 4 and 8 s, a success at the second attempt that stops the others, and no call after the panel is removed from the page
- [x] 1.5 Verify that a single load runs at a time: a test fires `ready` while an attempt is running and checks that the plugin list is asked once for that attempt; and that a module already imported is not imported again by a later successful load (count of calls of the fake `importModule`)

## 2. Render and texts

- [x] 2.1 In `render()`, show a progress with `shell.reconnecting` for `reconnecting`, and add a **Retry** button (`ha-button`, with the fallback of `frontend/src/components/ha.ts`) under the alert of `shell.plugins_error` that calls `requestLoad()` and shows `loading`; verify with tests: the text is shown while reconnecting, **Retry** after an error loads the plugins and shows the pages
- [x] 2.2 Add `shell.reconnecting` ("Reconnecting to Home Assistant…") and `shell.retry` ("Retry") to the English, French and German catalogs of `frontend/src/shell-translations.ts`; verify `frontend/test/shell-translations.test.ts` passes

## 3. Documentation

- [x] 3.1 In `docs/user/dashboard.md`, in English, say that after the connection to Home Assistant was lost (a tab in the background, a screen turned off, a restart) the dashboard says that it is reconnecting and loads again by itself, and that **Retry** loads it again after an error; verify `npm run check:docs` and `npm run check:completeness` pass
- [x] 3.2 Add an entry under `## [Unreleased]` of `CHANGELOG.md`, in English, under `### Fixed`, that closes issue #66, and state under `### For plugin authors` that nothing changes for plugins; verify `frontend/test/docs.test.ts` passes

## 4. Integration checks

- [ ] 4.1 Run `npm run check` and `npm test` in the devcontainer, and verify they pass
- [x] 4.2 On the development Home Assistant, with "Suspend background connections" on: open the dashboard, hide the tab for more than 5 minutes, come back, and verify that the dashboard shows its pages without a reload; then restart Home Assistant with the dashboard open and verify that it shows "Reconnecting to Home Assistant…" and then its pages

## Workflow follow-up

- Open a pull request that closes issue #66.
- Archive the change after review, then verify the archived `dashboard-panel` spec.
