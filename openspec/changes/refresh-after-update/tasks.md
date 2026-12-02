# Tasks

## 1. Update notice module

- [x] 1.1 Create `frontend/src/update-notice.ts` (TypeScript, English comments): a function that takes the element to fire from,
  the server version and options, translates with the shell catalog in the language of the user, and fires `hass-notification`
  (`bubbles`, `composed`) with
  `{ id: "vtherm-dashboard-update", message, action: { text, action }, duration: -1, dismissable: true }` when the server
  version differs from `DASHBOARD_VERSION` and was not announced yet in the page; an injectable reload function
  (`location.reload()` by default); a reset of the announced versions for the tests. Verify with `npm run lint` and `npm run typecheck`
  at the root of the repository.
- [x] 1.2 Add the keys `update.available` (with the `{version}` argument) and `update.reload` in English, French and German to
  `frontend/src/shell-translations.ts`. Verify that `frontend/test/shell-translations.test.ts` passes (same keys in the three
  languages).
- [x] 1.3 Write `frontend/test/update-notice.test.ts`: no event when the versions are equal; one event with the version, the
  translated texts, `duration: -1` and the id when they differ; no second event for the same version; a new event for another
  version; the action calls the injected reload function. Verify the test passes with `npx vitest run test/update-notice.test.ts`.

## 2. Checks in the panel

- [x] 2.1 In `start()` of `frontend/src/panel.ts`, replace the `console.warn` by a call to the update notice with
  `list.dashboard_version`, and keep loading the plugins. Verify with a test in `frontend/test/panel.test.ts`: a fake server that
  answers another version makes the panel fire the toast and still shows the pages; the same version fires nothing.
- [x] 2.2 Listen to the `ready` event of `hass.connection` while the panel is attached and has a `hass` (added when `hass` is first
  set or when the panel is attached again, removed in `disconnectedCallback`), through a narrow local type; do nothing when
  `connection` is missing. Verify in `frontend/test/panel.test.ts` with a fake connection that the listener is added, and removed
  when the panel is detached.
- [x] 2.3 On `ready`, mark a check as pending and run it on the next `hass` whose `config.state` is `RUNNING` (at once when it
  already is): call `fetchPluginList` without development entries, give `dashboard_version` to the update notice, and ignore a
  failure. Verify in `frontend/test/panel.test.ts`: a `ready` while the state is `STARTING` sends no command until a `hass` with
  `RUNNING` arrives, then the toast is fired for a new version; a failing command fires nothing and does not break the panel; a
  restart with the same version fires nothing.
- [x] 2.4 Verify in `frontend/test/panel.test.ts` that a panel element created again in the same page does not announce a version
  already announced, and that the toast action reloads through the injected function without forcing anything else.
- [x] 2.5 Document the behavior in `docs/user/dashboard.md`, in a new section "After an update": the toast, the Reload action, that
  nothing reloads by itself, and that the dashboard keeps working until the page is reloaded. Add an entry under `[Unreleased]` →
  `Added` in `CHANGELOG.md` that cites issue #25. Verify with `npm run check:docs` and `npm run test:docs`.

## 3. Integration check

- [x] 3.1 Run the whole frontend test suite, `npm run lint`, `npm run typecheck` and `npm run check:js` at the root of the
  repository and verify they pass.
- [x] 3.2 In the dev container, build the frontend, open the dashboard, change the version in `manifest.json`, build again and
  restart Home Assistant without reloading the page: verify that the toast appears once Home Assistant is running, in the language
  of the user, and that Reload loads the new version.

## Workflow follow-up

- Archive the change with the release that ships it.
