# Tasks

## 1. Rows of the grid

- [x] 1.1 In `frontend/src/components/widgets.ts`, set `WIDGET_ROW` to 120, add `grid-auto-rows: minmax(var(--vtherm-widget-row), auto)` to the host, give each card `grid-row: span <rows>` from the resolved size (1 by default), and remove `minHeightOf` and the inline `min-height`; replace the `minHeightOf` cases of `frontend/test/widgets.test.ts` with cases on the span of the rows (span 1 without `size`, span 2 for `rows: 2`, span 3 for `rows: 3`) and verify they pass
- [x] 1.2 Verify in `frontend/test/widgets.test.ts` that the host declares rows of `--vtherm-widget-row` with `minmax(..., auto)` so a card is never clipped, and that on a narrow screen a card keeps its `grid-row` span while its `grid-column` becomes `1 / -1` (update `frontend/test/narrow-styles.test.ts` if it reads the minimal height)
- [x] 1.3 Update the size checks of `frontend/test/feature-widgets.test.ts`, `frontend/test/detail-widgets.test.ts` and `frontend/test/global-widgets.test.ts` that read `minHeightOf` or `min-height`, so they assert the span of columns and of rows of each native widget as the delta spec lists them (base, feature and others: one row; Auto TPI, Énergie, Chaudière centrale: two rows; Historique, Température extérieure, Puissance demandée à la chaudière: two columns and two rows); verify the three files pass

## 2. Rule of the charts

- [x] 2.1 Add a TypeScript test in `frontend/test/` that renders every native widget contribution with the fixtures that make its charts appear (reuse those of `detail-widgets.test.ts` and `global-widgets.test.ts`, moved to a shared helper if needed), finds `vtherm-time-chart` or `vtherm-history-curve` in its shadow DOM, and asserts `rows >= 2` for each one found; assert also that the widgets found are exactly Historique 24 h, Énergie du thermostat, Température extérieure and Puissance demandée à la chaudière, so the test cannot pass without charts; verify it passes, and fails when the `rows` of one of them is removed

## 3. SDK and documentation

- [x] 3.1 Update the English documentation comments of `WIDGET_ROWS` and `WidgetSize` in `packages/sdk/src/types.ts` and of `ResolvedWidgetSize` and `resolveWidgetSize` in `packages/sdk/src/placement.ts`: `rows` is a number of rows of 120 px of the grid, 1 by default, a widget that draws a chart declares 2 or more, a card grows when its content is higher; no change of type or validation; regenerate `docs/reference/sdk/` with `npm run docs:reference` and verify `npm run check:reference` passes
- [x] 3.2 Rewrite the section "Size and grid" of `docs/plugins/hooks-and-placement.md` in English (rows of 120 px, 256 px and 392 px for two and three rows, stacking of the widgets of one row beside a taller one in the order of the placements, growth without clipping, the rule of the charts, narrow screen keeping the rows) and the comments of `docs/examples/typescript/widget-size.ts`; run `npm run docs:sync` and verify `npm run check:docs`, `npm run check:completeness` and `npm run test:docs` pass
- [x] 3.3 Add an entry under `## [Unreleased]` of `CHANGELOG.md`, in English, that closes issue #18 and states the change of look for the plugins: `rows` counts rows of 120 px instead of a minimal height of 140 px units, `rows: 2` gives 256 px, and a widget without `size` is at least 120 px high; verify `frontend/test/docs.test.ts` passes

## 4. Integration checks

- [x] 4.1 Run `npm run check` and `npm test` in the devcontainer, and verify they pass
- [x] 4.2 On the development Home Assistant, after a reload of the dashboard at 1 440 px: verify that the Verrouillage, Présence and Synchronisation widgets are 120 px high in a row without a chart; that two widgets of one row placed after the Apprentissage Auto TPI widget stack beside it; that the Overview page and the overview of a thermostat show their charts in full; and that at 375 px every card takes one column and keeps its rows

## Workflow follow-up

- Open a pull request that closes issue #18.
- Archive the change after review, then verify the archived `overview-widgets` and `ui-plugin-sdk` specs.
