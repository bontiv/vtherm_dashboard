# Tasks

Tests run in the devcontainer of `vtherm-workspace`, from `/workspaces/vtherm-workspace/vtherm_dashboard`, as the user `vscode`.

## 1. Remove "Requested → applied" from the Temperature widget

- [x] 1.1 In `frontend/src/native/widgets/core.ts`, remove the `requested` row of `TemperatureWidget.render` and its two reads, and update the class comment if it mentions the setpoints that a feature changed; verify `npm run typecheck` passes
- [x] 1.2 Remove `requestedTarget` and `appliedTarget` from the readers in `frontend/src/native/widgets/runtime.ts`; verify `grep -rn "requestedTarget\|appliedTarget" frontend` finds nothing
- [x] 1.3 Remove `widget.temperature.requested` from `scripts/widget-texts.ts`, then run `npm run catalogs:generate`; verify `npm run check:catalogs` passes and the key is gone from `frontend/src/native/catalogs/core.ts` in English, French and German
- [x] 1.4 In `frontend/test/native-widgets.test.ts`, replace the test "shows the setpoint asked for and the one applied when a feature changed it" with one where `current_state.target_temperature` (17) differs from `requested_state.target_temperature` (21) and `temperature` is 17: the gauge name says "consigne 17", and neither "21 → 17" nor a `.requested` element is rendered; verify `npx vitest run frontend/test/native-widgets.test.ts` passes
- [x] 1.5 In `docs/user/dashboard.md`, remove the "requested → applied" clause from the description of the Temperature card; verify `npm run check:docs` passes and `grep -rn "requested → applied" docs` finds nothing

## 2. One drawing for every gauge, with an arrow for the marker

- [x] 2.1 In `frontend/src/components/overview/gauge.ts`, remove the `ha-gauge` branch of `render` and the styles that only served it (`ha-gauge`, `.warning ha-gauge`, `--gauge-color`), always render the own SVG arc with the `.value` text, the marker line of text and the "unavailable" mention, and update the class comment, which says that it draws `ha-gauge` when Home Assistant defines it; verify `npm run typecheck` and `npm run lint` pass
- [x] 2.2 In the same file, replace the marker line by a filled arrow path, class `marker`, drawn at the left end of the arc and rotated around its center by `180° × share` of the marker (share clamped to the range), filled with `--primary-text-color` and outlined with 1 px of `--card-background-color`, with its base inside the arc (radius 28) and its tip pointing outwards near the outer edge of the band (radius 42), as the design describes; verify in `frontend/test/overview-components.test.ts` that `svg .marker` is a `path` whose rotation is `90deg` for a marker 21 on the range 7 to 35, and that no `line` is drawn
- [x] 2.3 In `frontend/test/overview-components.test.ts`, rewrite the test "is drawn by its own arc when ha-gauge is not defined, and by ha-gauge when it is, with the same accessible name" so that, with a stub `ha-gauge` defined, the gauge renders no `ha-gauge`, still renders its `svg` arc and a single `.value` text, and keeps the same accessible name; verify `npx vitest run frontend/test/overview-components.test.ts` passes
- [x] 2.4 Check that `frontend/test/detail-widgets.test.ts` (humidity) and the other tests that read `.value` of a gauge still pass; verify `npx vitest run frontend/test/detail-widgets.test.ts frontend/test/feature-widgets.test.ts frontend/test/global-widgets.test.ts frontend/test/native-widgets.test.ts` passes
- [x] 2.5 Add entries under `## [Unreleased]` in `CHANGELOG.md`: under `### Changed`, the Temperature widget no longer shows "requested → applied", and every gauge has the same drawing in every tab, writes its value once and marks its setpoint or threshold with an arrow; under `### For plugin authors`, `vtherm-gauge` never renders `ha-gauge` any more; verify the entries sit in the unreleased section

## 3. Integration check

- [x] 3.1 Run `npm run check` and `npm test` in the devcontainer and verify both pass
- [x] 3.2 Open the overview of a thermostat in Home Assistant (`bash .devcontainer/start-ha.sh --dev-frontend`), and verify that the Temperature card shows the room temperature once, under the arc, with the setpoint marked by an arrow, the setpoint line under the value and no "Requested → applied" line; then open a dashboard with a Gauge card, come back, and verify that the gauges keep the same drawing

## Workflow follow-up

- Run `openspec validate simplify-temperature-widget --strict` before archiving.
- Reference issue #42 in the pull request so it closes on merge.
- Archive the change once the tests and documentation are green.
