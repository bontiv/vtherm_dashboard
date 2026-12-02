# Tasks

## 1. Texts

- [x] 1.1 Add the keys of the command (start, stop, reset switch, dialog title, body, confirm, cancel, error) to `AUTO_TPI_WIDGET_TEXTS` in `scripts/widget-texts.ts`, in English, French and German. Verify: `npm run catalogs:generate` then `npm run check:catalogs` and `npm run check:completeness` pass.

## 2. Widget

- [x] 2.1 In `frontend/src/native/widgets/core_tpi_auto.ts`, add the state (`resetData`, `confirming`, `busy`, `error`) and the method that calls `versatile_thermostat.set_auto_tpi_mode` with `entity_id` of `runtime.climateId`, always sending `reinitialise`. Verify: unit test that the call data are `{entity_id, auto_tpi_mode: true, reinitialise: false}` to start and `{entity_id, auto_tpi_mode: false, reinitialise: false}` to stop.
- [x] 2.2 Draw the button with `renderButton` ("Start" when `off`, "Stop" when `active` or `bootstrap`), disabled while `busy`. Verify: test of the label for `off`, `active` and `bootstrap`, and of the disabled button while the call is pending.
- [x] 2.3 Draw the switch "Reset the learning data" (`ha-switch`, checkbox fallback) only while the learning is stopped, and the confirmation with `renderDialog` when the switch is on; send `reinitialise: true` only after the confirmation and turn the switch off after every call. Verify: tests for confirm, cancel (no call), and the switch hidden in `active`.
- [x] 2.4 Show the error of a failed call with `renderAlert("error", …)`, re-enable the button, keep the state of the sensor, clear the alert at the next click. Verify: test with a rejecting `callService`.
- [x] 2.5 Update the header comments of `core_tpi_auto.ts` (it no longer says "draws no button") and `native-widget.ts` (the widgets only show, except Auto TPI). Verify: re-read the diff.
- [x] 2.6 Check the layout of the card (one column, two rows) at 1 440 px and at 375 px with the button and the switch. Verify: `frontend/test/narrow-styles.test.ts` passes; look at the widget in the preview (`frontend/preview`) in the stopped, active and error states.

## 3. Tests

- [x] 3.1 Add the tests of 2.1 to 2.4 to `frontend/test/detail-widgets.test.ts`, with `FakeHass` recording the calls. Verify: `npm test -- detail-widgets` passes.
- [x] 3.2 In `frontend/test/native-widgets.test.ts`, keep "never call a service" for the widgets it covers, and add a test that the other native widgets of the thermostat overview, Auto TPI excepted, call no service when every element is clicked. Verify: `npm test -- native-widgets` passes.

## 4. Specs and docs

- [x] 4.1 Edit the Purpose line of `openspec/specs/overview-widgets/spec.md` so that it no longer says that every native widget is read-only (the delta spec does not carry it). Verify: `openspec validate auto-tpi-start-stop` passes.
- [x] 4.2 Update `docs/user/dashboard.md` (the Auto TPI paragraph and the sentence "The widgets of the dashboard only show"), `docs/plugins/native-plugins.md` (native widgets only show, except Auto TPI), in English. Verify: `npm run check:docs` passes.
- [x] 4.3 Add an entry under `[Unreleased]` in `CHANGELOG.md` (issue #32), without a "For plugin authors" change. Verify: the entry is in the section `Added`.

## 5. Final check

- [x] 5.1 Run the whole check: `npm run check` and the frontend tests. Verify: they pass, and `git --no-pager diff --stat` shows only the files named above.
