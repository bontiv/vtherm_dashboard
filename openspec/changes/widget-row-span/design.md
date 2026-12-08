# Design

## Context

See proposal.md - Why. The behavior to reach is in specs/overview-widgets/spec.md and specs/ui-plugin-sdk/spec.md.

Current state of `frontend/src/components/widgets.ts`:

- The host is a CSS grid with `grid-template-columns: repeat(var(--vtherm-widget-columns), ...)`, `grid-auto-flow: row` and no
  `grid-auto-rows`: every implicit row is `auto`, as high as its tallest card, and the cards stretch to it (default `align-items`).
- Each card gets `grid-column` from `spanOf` and, only when the widget declares `rows`, a `min-height` from `minHeightOf`
  (`rows * --vtherm-widget-row + (rows - 1) * --vtherm-widget-gap`, with `WIDGET_ROW = 140`). No card has `grid-row`, so a card of
  `rows: 2` sits in one row that it makes taller, and nothing can stack beside it.
- `resolveWidgetSize` in `packages/sdk/src/placement.ts` already resolves `rows` to 1 when it is absent; the grid reads the declared
  `rows` instead, to keep "no minimal height" for the widgets without it.
- The charts (`vtherm-time-chart`, drawn directly or through `vtherm-history-curve`) have a fixed SVG height of 180 px, plus the
  legend. A card with one chart is therefore already higher than 256 px (title, padding, chart, legend). The native widgets that draw a
  chart are Température extérieure, Puissance demandée à la chaudière, Historique 24 h and Énergie du thermostat; all declare `rows: 2`.

## Goals / Non-Goals

**Goals:**

- Make `rows` a number of rows of the grid, so that widgets of one row stack beside a widget of two or three rows.
- Give a widget of a single state or value a card of 120 px.
- Make the rule "a chart takes two rows or more" checked for the native widgets.

**Non-Goals:**

- Changing the height of the charts: they keep their fixed 180 px (decision of the user). A card with a chart may be higher than its
  rows; its rows then grow.
- Changing the types, the allowed values or the validation of `size` in the SDK.
- Packing the cards (`grid-auto-flow: dense`) or reordering them.
- Capping the height of a card or clipping its content.

## Decisions

### 1. Real rows: `grid-auto-rows` and `grid-row: span`

The host gets `grid-auto-rows: minmax(var(--vtherm-widget-row), auto)`, and each card gets `grid-row: span <rows>` with the resolved
`rows` (1 by default), next to its `grid-column`. `minHeightOf` and the inline `min-height` are removed.

With the auto-placement in `row` flow (not dense), a card of `rows: 2` reserves the cell under it, and the next cards of one row fill the
remaining cells of the first row, then the cells of the second row beside it: they stack, in the order of the placements, which stays
the order of the DOM, of reading and of the keyboard.

`minmax(120px, auto)` keeps the growth: a track grows to the tallest card of one row placed in it, and the extra height of a card that
spans several tracks is spread over them. Nothing is clipped, so a third-party widget without `size` whose content is higher than
120 px keeps showing all of it, as today.

Alternative rejected: keep the `min-height` and add `align-self: start` to the cards without `rows`. The small cards would stop
stretching, but they would leave a hole under them instead of stacking, which is what the issue asks.

### 2. A row of 120 px

`WIDGET_ROW` becomes 120. It is the height of a card with a heading and one state icon or one value line (16 px of padding top and
bottom, the heading, a gap and the element), so a widget of a single element fills exactly one row. Two rows are 256 px and three rows
392 px, gaps included.

The cards keep stretching to their tracks (default `align-self: stretch`): a row of cards keeps a straight bottom edge. The cost is that
a small card stacked beside a chart higher than its rows grows with those rows (scenario "Graphique plus haut que ses rangées"). This is
accepted with the fixed height of the charts.

### 3. Narrow screen

The narrow media query already forces `grid-column: 1 / -1`. It does not touch `grid-row`, so every card keeps its span and therefore
its height. There is only one column, so nothing stacks.

### 4. The rule of the charts, checked by a test

A frontend test renders every native widget contribution with the fixtures that already make its charts appear in
`frontend/test/detail-widgets.test.ts` and `frontend/test/global-widgets.test.ts`, looks for `vtherm-time-chart` or
`vtherm-history-curve` in its shadow DOM, and asserts that the contribution declares `rows >= 2`. The test also asserts that the set of
widgets found with a chart is the expected four, so it cannot pass because no chart was rendered.

Alternative rejected: a check at run time in the grid. The grid does not know what a widget draws, and a warning in the console would
reach the users, not the authors. For third-party plugins the rule is documented in the SDK comments and in the guide of the hooks.

### 5. SDK and documentation

Only documentation comments change in `packages/sdk/src/types.ts` (`WIDGET_ROWS`, `WidgetSize`) and `packages/sdk/src/placement.ts`
(`ResolvedWidgetSize`, `resolveWidgetSize`): `rows` is a number of rows of 120 px, 1 by default. The generated reference in
`docs/reference/sdk/` is regenerated. `docs/plugins/hooks-and-placement.md` (Size and grid) and its example
`docs/examples/typescript/widget-size.ts` describe the rows, the stacking and the rule of the charts.

## Risks / Trade-offs

- [A small card beside a chart is higher than 120 px, because the chart makes its rows grow] → Accepted with the fixed height of the
  charts. Placing the small widgets after the charts of the same width keeps them in rows of 120 px.
- [A third-party widget designed for a minimal height of 296 px with `rows: 2` gets 256 px] → Its content still grows the card, so
  nothing is cut; only its empty space is smaller. Noted in the changelog.
- [A third-party widget without `size` that is very short is now 120 px high] → It looks like the native widgets of one element.
- [A tall card without `rows` makes its whole row grow, and its neighbors stretch] → Unchanged from today.

## Migration Plan

None: frontend layout and documentation only, no stored data and no change of API. Rolling back restores the minimal heights.
