# Tasks

No `design.md`: the change touches three widget files and reuses the step mode that `vtherm-time-chart`
already has (series option `step`, drawn as `H…V…` path segments and held until the end of the window,
covered by `frontend/test/time-chart.test.ts`). All code below is TypeScript, and every comment, test
name and documentation line is written in English.

## 1. Let the shared curve draw steps

- [x] 1.1 In `frontend/src/native/widgets/history-curve.ts`, add a `step` boolean property to `VThermHistoryCurve` (declared in `properties`, documented in English, `false` in the constructor) and pass it as `step` on the series given to `vtherm-time-chart`; verify with `npm run typecheck`
- [x] 1.2 In `frontend/test/global-widgets.test.ts`, assert that the curve of the outdoor temperature is not drawn as steps (its series has no `step: true` and its `path.line` has sloped `L` segments); verify with `npm test -- frontend/test/global-widgets.test.ts`

## 2. Draw the Energy curve as steps

- [x] 2.1 In `frontend/src/native/widgets/core_power_energy.ts`, set `.step=${true}` on the `vtherm-history-curve` of the mean power, and say in the file header that the curve is drawn as steps because the mean power holds for a whole cycle; verify with the test of 2.2
- [x] 2.2 In `frontend/test/detail-widgets.test.ts`, extend "the widget Energy" so that, with the samples 300 W then 420 W, the series given to `vtherm-time-chart` has `step: true` and the drawn `path.line` holds a vertical segment (`V`) and no sloped segment (`L`); verify with `npm test -- frontend/test/detail-widgets.test.ts`
- [x] 2.3 Update the Energy line of `docs/user/dashboard.md` to say that the mean power of the cycle is drawn as steps over 24 hours, each value holding until the next cycle; verify with `npm run check:docs`

## 3. Draw the boiler power curve as steps

- [x] 3.1 In `frontend/src/native/widgets/core_central_boiler.ts`, set `.step=${true}` on the `vtherm-history-curve` of the total power asked, and say in its comment that the power jumps when a thermostat starts or stops asking for heat; verify with the test of 3.2
- [x] 3.2 In `frontend/test/global-widgets.test.ts`, extend the boiler power test so that, with the samples 0.5 kW then 1.8 kW, the series has `step: true`, the drawn `path.line` holds a vertical segment and no sloped segment, and the threshold is still a rule; verify with `npm test -- frontend/test/global-widgets.test.ts`
- [x] 3.3 Update the "Power asked of the boiler" line of `docs/user/dashboard.md` to say that its curve is drawn as steps; verify with `npm run check:docs`

## 4. Changelog and integration check

- [x] 4.1 Add an entry under `## [Unreleased]` of `CHANGELOG.md` (section `### Changed`): the curves of the Energy and Power asked of the boiler widgets are drawn as steps (issue #26), with no change for plugin authors; verify that the section reads as the earlier versions do
- [x] 4.2 Run `npm test`, `npm run typecheck` and `npm run lint`, and verify that all pass
- [x] 4.3 Build the frontend with `npm run build` and look at the widgets in the dev Home Assistant (`npm run dev`): the Energy and boiler power curves show flat steps with vertical jumps, the cursor reads the value of the step it is on, and the outdoor temperature curve is still a line; verify in light and dark themes

## Workflow follow-up

- Validate the change with `openspec validate energy-stepline-chart --strict` before review.
- Archive the change once it is merged; the requirements "Widget Énergie du thermostat" and "Widget Puissance demandée à la chaudière" of `openspec/specs/overview-widgets/spec.md` then carry the step rule and its scenarios.
- Close issue #26 with the pull request.
