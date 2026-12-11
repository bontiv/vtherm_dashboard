# Tasks

Tests run from the root of `vtherm_dashboard` (on the host, or in the devcontainer of `vtherm-workspace` as the user `vscode`).

## 1. No "Expected active, off" for a thermostat over a switch

- [x] 1.1 In `frontend/src/native/widgets/runtime.ts`, add to `detailAttributes` a reader `overSwitch` that is true when the attributes of the climate have a `vtherm_over_switch` record; verify `npm run typecheck` passes
- [x] 1.2 In `frontend/src/native/widgets/core_details.ts`, show the `.expected` warning of `DevicesWidget.render` only when the thermostat is not over a switch, so that a thermostat over a switch falls back to the `.activity` icon, with a comment that says why; verify `npm run lint` passes
- [x] 1.3 In `frontend/test/detail-widgets.test.ts`, run the warning test on a thermostat over a climate, and add a test where a thermostat over a switch has `should_device_be_active` true and `is_device_active` false: no `.expected` element, and the `.activity` label is "Aucun équipement actif"; verify `npx vitest run frontend/test/detail-widgets.test.ts` passes

## 2. Documentation

- [x] 2.1 In `docs/user/dashboard.md`, say that "Expected active, off" is not shown for a thermostat over a switch, and why; verify `npm run check:docs` passes
- [x] 2.2 Add an entry under `### Fixed` of `## [Unreleased]` in `CHANGELOG.md` that references issue #64; verify the entry sits in the unreleased section

## 3. Integration check

- [x] 3.1 Run `npm run lint`, `npm run typecheck` and `npx vitest run frontend/test` and verify they pass

## Workflow follow-up

- Run `openspec validate fix-expected-active-over-switch --strict` before archiving.
- Reference issue #64 in the pull request so it closes on merge.
- Archive the change once the pull request is merged.
