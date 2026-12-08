# Tasks

## 1. Split and join of the per-device values

- [x] 1.1 Create `frontend/src/native/underlying-values.ts` (TypeScript, English header and comments) with `entitiesByUnderlying`, `storedEntities`, `degreesByUnderlying`, `storedDegrees` and the count of missing values, as described in design.md; verify with a new `frontend/test/underlying-values.test.ts` covering: positional entities with empty cards, all empty → `[]`, extra stored values beyond the devices, `20,25,30` round trip, hole filled with 0 (min) and with the valve `max` attribute or 100 (max), trailing empty cards trimmed, all empty → `""`, unreadable strings (`5.5`, `a,b`) → `undefined`, missing counts for required and all-or-none keys
- [x] 1.2 Add the table of grouped per-device keys (`valve_regulation`, `type` over a valve, `sync_device_internal_temp`) with the kind, rule (required, all-or-none, optional) and error code of each key; verify with a test in `frontend/test/native-tabs.test.ts` that, for every thermostat type × regulation mode × synchronization on/off, the grouped keys are not also drawn as generic fields

## 2. Server-side refusal of entity lists with holes

- [x] 2.1 In `custom_components/vtherm_dashboard/config_flow_driver.py`, refuse a change of `opening_degree_entity_ids`, `closing_degree_entity_ids` or `sync_entity_ids` that contains `None` or an empty string with `FieldError(tab, key, code)` (`valve_regulation_nb_entities_incorrect` or `sync_device_internal_temp_nb_entities_incorrect`), before the flow is started; apply Black (180) and pylint; verify with new cases in `tests/test_config_flow_driver.py` (opening hole, partial closing, full closing accepted, no closing accepted, synchronization hole, full synchronization accepted) run in the devcontainer
- [x] 2.2 Document the refusal in `docs/contributing/config-flow-driver.md` and verify `npm run check:docs` passes

## 3. Per-device cards in the native tab

- [x] 3.1 In `frontend/src/native/native-tab.ts`, draw the per-device block after the global fields: one card per underlying titled with the device (as `renderCommands` does), with `ha-selector` entity pickers (single, `number`/`input_number`) for the entities and `ha-selector` number selectors (integer, %, step 1) for the openings; an empty state when there is no underlying; extra cards without a device for extra stored values, with a way to clear them; verify with tests in `frontend/test/native-ha-controls.test.ts` for a thermostat over a climate with two climates (valve regulation), a thermostat over a valve with three valves, and the synchronization with two climates (scenarios of the `ha-native-controls` delta)
- [x] 3.2 Choose the label and hint of the synchronization entity of each card from `sync_with_calibration` in the draft; verify with a test that toggling the option changes the label of every card without changing the entities
- [x] 3.3 Show an unreadable stored opening string in a Home Assistant text field, unchanged until edited; verify with a test that a stored `5.5` stays in the draft unchanged and is shown as text
- [x] 3.4 Show the "closing on every device or none" error in the block and mark the cards without a closing entity when only some have one; show the server errors of the grouped keys (and the `base` count errors of these tabs) under the block; verify with tests on a partial closing list, on a server error `max_opening_degrees`, and on `sync_device_internal_temp_nb_entities_incorrect` reported by the save
- [x] 3.5 Draw the plain HTML fallback of the block (no `ha-selector`) with one `input` per value, as `renderCommands` does; verify with a fallback test that values remain editable
- [x] 3.6 Check the layout on a wide and a narrow screen (cards full width of the grid, stacked on a phone) and verify with `frontend/test/config-form-layout.test.ts` / `narrow-styles.test.ts` cases

## 4. Section status

- [x] 4.1 Count the missing values of the sections with per-device cards from the table of grouped keys, in `frontend/src/native/fields.ts` or the status of `native-plugin.ts`; verify with tests in `frontend/test/side-menu-status.test.ts` for the four scenarios of the `config-section-status` delta

## 5. Valve curve as a step line, in each card

- [x] 5.1 In `frontend/src/components/diagrams/regulation.ts`, add a pure function for the retained asked opening of the regulation threshold (0 below it, then steps of its width from the effective opening threshold) and redraw `valve_curve` as a step line over the dashed continuous curve, with the key `auto_regulation_dtemp` (bounds 0 to 100, example 10), the opening threshold raised to the regulation threshold, and the caption that states the rule both ways; verify with tests in `frontend/test/diagrams.test.ts` for the scenarios of the "Valve curve as a step line" requirement (threshold 10 %, threshold above the opening threshold, threshold 0, highlight)
- [x] 5.2 Remove the valve group from `GROUP_DIAGRAMS` and draw a `valve_curve` tile in each valve card, with the values of that card and the shared settings; verify with tests in `frontend/test/field-help.test.ts` / `native-ha-controls.test.ts` (two cards with different minimums, shared setting changed redraws every card) and with `narrow-styles.test.ts` for the tile under the fields on a phone
- [x] 5.3 Make `diagramOfField("auto_regulation_dtemp", …)` return `valve_curve` when the thermostat drives a valve and `send_threshold` otherwise; verify with tests in `frontend/test/native-help.test.ts` for over a valve, over a climate with and without valve regulation

## 6. Regulation threshold in the shared settings of the valve regulation tab

- [x] 6.1 In `frontend/src/native/tab-definitions.ts` and `native-tab.ts`, add borrowed fields to a tab layout: the valve regulation tab shows `auto_regulation_dtemp` (from `STEP_THERMOSTAT_CLIMATE`) among its shared fields, proposes its changes under the tab `type`, and shows the server errors of `type` for that key; verify with tests in `frontend/test/native-tabs.test.ts` and `frontend/test/draft.test.ts` that a change in either tab gives one change in `type`, that both tabs show the same value, and that a `type` error on the key is shown in both tabs
- [x] 6.2 Show `auto_regulation_dtemp` with the unit % in both tabs when a climate uses valve regulation, and ° otherwise; verify with a test in `frontend/test/native-ha-controls.test.ts`
- [x] 6.3 Check that the save of a change made in the valve regulation tab reaches the underlyings step: add a case in `tests/test_save_command.py` or `tests/test_config_flow_driver.py` with changes `{"type": {"auto_regulation_dtemp": 15}}` on a thermostat over a climate in valve regulation, and verify that the stored opening threshold is raised to 15 when it was lower; run it in the devcontainer

## 7. Texts and documentation

- [x] 7.1 Rewrite in `scripts/native-texts.ts` the `hint.*` and `info.*` texts of `opening_degree_entity_ids`, `closing_degree_entity_ids`, `min_opening_degrees`, `max_opening_degrees` and `sync_entity_ids` for one device (no comma, no order), add the two label/hint pairs of the synchronization entity (with and without calibration), the keys of the card title fallback, the extra card, the empty state and the closing rule in en, fr and de, and the step line texts of `valve_curve` (caption, regulation threshold label) and a hint of `auto_regulation_dtemp` for the valve regulation tab; run `npm run catalogs:generate` and verify `npm run check:catalogs` and `frontend/test/native-help-texts.test.ts` pass, and that no shown text of these fields mentions commas or the order of the devices
- [x] 7.2 Update `docs/user/configuration.md` (underlyings of a valve, Valve regulation and Synchronize device temperature sections: one card per device with its own valve curve, shared settings of each tab including the regulation threshold shown in both tabs, closing on every device or none) and the diagrams list of `docs/plugins/native-plugins.md` (valve curve per card, step line) and verify `npm run check:docs` passes

## 8. Integration checks

- [ ] 8.1 Run `npm run check` and `npm test`, and the Python tests in the devcontainer; verify all pass
- [ ] 8.2 In a running Home Assistant (devcontainer), open a thermostat over a climate with valve regulation, synchronization and two climates, and a thermostat over a valve with two valves; set per-device values and the regulation threshold from the valve regulation tab, save, reload, and verify that the stored `opening_degree_entity_ids`, `sync_entity_ids`, `min_opening_degrees` and `max_opening_degrees` of the entries match the cards

## Workflow follow-up

- Archive the change after the review, with the release skill or `openspec archive settings-by-underlying`.
- Close issue #34 with the pull request.
