# Tasks

## 1. Save of a feature tab: walk its form and keep its switch

- [x] 1.1 In `frontend/src/native/tab-definitions.ts`, add a pure helper (for example `withFeatureSteps(changes, values, kind)`) that, for each definition with a `feature` that is on in the values: adds the tab of the feature (with its changes, or `{}`) when the changes turn the feature on in the step that `featureStepOf` gives; and adds `{ [feature]: true }` to that step when the changes touch the tab of the feature. Verify with new cases in `frontend/test/creation-tabs.test.ts` (or a new `frontend/test/feature-steps.test.ts`) in TypeScript: central window turned on with no field changed gives `{ features: { use_window_feature: true }, window: {} }`; a central window threshold change alone gives `{ features: { use_window_feature: true }, window: { window_auto_open_threshold: 4 } }`; a feature that is off, or a tab without a feature, is left alone; `sync_device_internal_temp` uses the step `type`.
- [x] 1.2 In `frontend/src/config/config-session.ts`, send the payload of the helper from `save` (through a parameter of `ConfigDraft.save` in `frontend/src/config/draft.ts`, or by building the call in the session) while the draft keeps its own changes, so that dirty state, Cancel and the saved values do not change. Verify with `frontend/test/config-session.test.ts` and `frontend/test/draft.test.ts`: the API receives the enriched tabs, and after a refused save the draft still has only the changes of the administrator.
- [x] 1.3 In `tests/test_config_flow_driver.py`, add driver tests against the real flow of Versatile Thermostat: a central configuration with `use_window_feature: true` and no window values accepts `{ "features": { "use_window_feature": true }, "window": { "window_auto_open_threshold": 4 } }` and stores the threshold (no `tab_unavailable`); `{ "features": { "use_window_feature": true }, "window": {} }` stores the defaults 30, 30, 3, 0, 30 and `window_turn_off`; and a next options flow offers `window` in its menu. Apply Black (180 columns) and pylint, then verify `pytest tests/test_config_flow_driver.py` passes in the devcontainer.
- [x] 1.4 Update `docs/user/configuration.md`, section "Optional features": turning a feature on and saving stores the values its section shows, and a section whose feature needs a value (such as the motion sensor) is refused until it has it. Add a "Fixed" line for issue #19 to `CHANGELOG.md` (Unreleased). Verify `npm run check:docs` passes.

## 2. Window method of an inheriting thermostat

- [x] 2.1 In `frontend/src/native/tab-definitions.ts`, change `windowMethod` so that, without a sensor, a thermostat that inherits the window (`use_window_central_config` not `false` while a central configuration exists) gives `drop`, and update its callers in `native-plugin.ts` (`nativeStatus`), `native-tab.ts` (`shownWindowMethod`) and `insight-panels.ts` so that they pass whether the thermostat inherits. Verify with `frontend/test/native-plugins.test.ts` / `native-tabs.test.ts`: inheriting without a sensor gives `drop` and no missing value, even when the central configuration has no threshold; a thermostat that does not inherit, without a sensor or a threshold, still gives `sensor` and `1` missing; inheriting with a sensor gives `sensor`.
- [x] 2.2 Verify in `frontend/test/native-tabs.test.ts` that, while the thermostat inherits, choosing "Temperature drop" without a sensor leaves the draft clean, and choosing "Opening sensor" then a sensor makes the draft dirty with `window_sensor_entity_id` in the tab `window`.
- [x] 2.3 Update `docs/user/configuration.md`, section "The detection of a window", with the rule for an inheriting thermostat (no sensor means Temperature drop, the sensor is not asked for), then verify `npm run check:docs` passes.

## 3. Warning for an incomplete central window

- [x] 3.1 Add the warning text to the `core_window` texts of `scripts/native-texts.ts` in English, French and German (the detection is not active until the general configuration has the opening threshold, or the delay and the action, of the window), run `npm run catalogs:generate`, then verify `frontend/test/i18n.test.ts` and `frontend/test/native-help-texts.test.ts` pass.
- [x] 3.2 In `frontend/src/native/native-tab.ts`, show the warning on the window tab of an inheriting thermostat when the central values lack `window_auto_open_threshold` for the method drop, or `window_delay` or `window_action` for the method sensor, with the link to the central Window section that the inherited panel already uses, and without changing the status. Verify in `frontend/test/native-tabs.test.ts`: the warning shows for a central configuration without a threshold, does not show for a complete one, and the menu entry of the thermostat shows no missing value.
- [x] 3.3 Document the warning in `docs/user/configuration.md`, section "The detection of a window", then verify `npm run check:docs` passes.

## 4. Integration checks

- [x] 4.1 Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run check:docs` and `pytest` in the devcontainer, and fix only the regressions caused by this change.
- [x] 4.2 On the development Home Assistant (http://localhost:8123), with the central configuration that has `use_window_feature: true` and no window values: open the thermostat `ffff` and check that its Window entry shows no missing value and that the warning links to the central Window section; save the central Window section with the opening threshold set to 4 and check it is stored; then turn the window off and on again in the central configuration, save without touching its fields, and check that the delays, thresholds, maximum duration and action are stored; finally create a new thermostat that inherits the window and check its Window entry has the inherited status. Record what was checked in this file.

## Verification record

- 4.1 (devcontainer): `npm test` 1518 passed (13 skipped), `npm run typecheck`, `npm run lint`, `npm run build` and
  `npm run check:docs` pass, `pytest` 365 passed. The tests of task 2.2 are next to the other tests of the method of detection, in
  `frontend/test/config-form-layout.test.ts`, rather than in `native-tabs.test.ts`.
- 4.2 (HA 2026.11, http://localhost:8123, frontend served by Vite from this branch):
  - `ffff`, which uses the central window while the central configuration had `use_window_feature: true` and no window values: its
    Window entry shows `Central` instead of `1 missing`, the method is **Temperature drop**, and the warning links to the central
    Window section.
  - From that link, the central opening threshold set to 4 and saved: stored with the delays (30, 30), the closing threshold (0), the
    maximum duration (30) and the action (turn off). Before this change, the same save was refused with `tab_unavailable`.
  - Central window turned off and saved: Versatile Thermostat removed the thresholds. Turned on again and saved without touching a
    field: the defaults 30, 30, 3, 0, 30 and `window_turn_off` are stored. `ffff` then shows the central values as chips, without the
    warning.
  - A new thermostat over a switch (`Issue19 fix`), created with the central configuration: its Window entry shows `Central`.
  - Seen while checking, not caused by this change: saving the central configuration reloads every VTherm, and with `--debug` the
    event loop of Home Assistant stayed blocked for about 30 s. The WebSocket of the page dropped, so the page reported
    "La configuration n'a pas pu être enregistrée : [object Object]" although the values were stored, and stayed in its saving state
    until it was reloaded.
