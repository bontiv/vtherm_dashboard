# Tasks

## 1. Shared surface primitives

- [ ] 1.1 Add a shared Lit style primitive for card surface, radius, compact spacing, focus, hover, and active states, then verify existing shared components can consume it without fixed brand colors.
- [ ] 1.2 Update widget-host and fallback card surfaces to use the shared conventions, then verify `frontend/test/widgets.test.ts` and `frontend/test/theme.test.ts` cover host, fallback, and theme behavior.
- [ ] 1.3 Update widget-card, value, gauge, bar, and state presentation for compact title/value/state hierarchy, then verify `frontend/test/overview-components.test.ts` and `frontend/test/native-widgets.test.ts` pass.

## 2. Panel and thermostat surfaces

- [ ] 2.1 Normalize top-tab, side-menu, thermostat-tile, alert, notice, and action-card rest/hover/focus/active styling with theme variables, then verify `frontend/test/thermostat-list.test.ts`, `frontend/test/panel.test.ts`, and `frontend/test/card-actions.test.ts` pass.
- [ ] 2.2 Keep thermostat action, preset, unavailable, and alert text alongside their accent treatment, then verify the existing thermostat-list scenarios remain accessible and readable.
- [ ] 2.3 Preserve mobile drawer, 44 px targets, safe areas, and horizontal-overflow rules while applying the shared surfaces, then verify `frontend/test/ha-screens.test.ts` and the narrow-layout tests pass.

## 3. Configuration card styling

- [ ] 3.1 Apply the shared surface conventions to native section cards and fallback cards, then verify `frontend/test/native-tabs.test.ts` and `frontend/test/native-ha-controls.test.ts` pass.
- [ ] 3.2 Visually differentiate collapsed and expanded advanced-settings panels without changing field grouping or automatic opening rules, then verify `frontend/test/config-form-layout.test.ts` passes.
- [ ] 3.3 Verify field rest, focus, invalid, disabled, and narrow target states through existing configuration and field-help tests, then update only directly related documentation if a public visual behavior is changed.

## 4. Theme and integration verification

- [ ] 4.1 Add focused frontend tests for shared theme-derived surfaces, semantic accents, card fallbacks, and keyboard focus states, then run `npm test -- frontend/test/widgets.test.ts frontend/test/overview-components.test.ts frontend/test/thermostat-list.test.ts frontend/test/panel.test.ts frontend/test/card-actions.test.ts frontend/test/native-tabs.test.ts frontend/test/config-form-layout.test.ts frontend/test/theme.test.ts frontend/test/ha-screens.test.ts`.
- [ ] 4.2 Run `npm run typecheck`, `npm run lint`, and `npm run build` for the workspace, then fix only regressions caused by this change.
- [ ] 4.3 Review affected user documentation and screenshots or visual examples, update English documentation when public dashboard presentation changes, and verify `npm run check:docs` and `npm run check:completeness` pass.

## Workflow follow-up

- Archive the change only after implementation has been completed with the `openspec-apply-change` workflow and the project review requirements are satisfied.
- Verify the archived result and review the final visual behavior in Home Assistant light and dark themes.
