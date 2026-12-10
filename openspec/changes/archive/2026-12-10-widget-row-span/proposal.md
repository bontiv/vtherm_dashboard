# Proposal

## Why

Issue #18: the height of the widget cards does not follow what they show. `rows` is only a minimal height, and the rows of the grid
take the height of their tallest card, so a widget that shows a single state (the lock, the presence) is stretched to about 296 px when
it sits next to a chart of two rows. Its single icon floats in an empty card, and two such widgets cannot stack next to the chart.
The issue asks that a widget with a chart takes at least two rows, and that a widget with a single simple element is at most 120 px
high, several of them stacking.

## What Changes

- The grid of the widgets gets real rows of 120 px: a widget spans `rows` rows of the grid (1 by default), instead of receiving a
  minimal height. Small widgets that follow a widget of two rows fill the second row beside it, so they stack, in the order of the
  placements.
- The unit of `rows` becomes 120 px instead of 140 px: one row is 120 px, two rows 256 px, three rows 392 px, gaps included. A card
  whose content is higher still grows, and nothing is cut.
- A widget without `size` takes one row of 120 px: a widget with a single state or value is 120 px high. A widget whose content is
  higher makes its row grow, as today.
- A widget that draws a chart SHALL declare `rows` of 2 or more. The native widgets already do; a test makes it a rule for them, and the
  SDK documentation states it for the widgets of other plugins.
- On a narrow screen, every card still takes one column and keeps the rows it spans.
- **BREAKING** for the authors of plugins, in look only: `rows` counts rows of 120 px instead of a minimal height of 140 px units, so a
  widget of `rows: 2` gets 256 px instead of at least 296 px, and a widget without `size` is at least 120 px high. The API, the types and
  the validation do not change: every declaration that was valid stays valid.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: the requirement **Grille et taille des widgets** changes (rows of 120 px spanned by the widgets, stacking, a chart
  on two rows or more), and the requirements on the size of the base, global, feature and detail widgets speak of rows instead of a
  minimal height.
- `ui-plugin-sdk`: the requirement **Taille d'un widget** changes: without `size`, a widget takes one column and one row of 120 px,
  and `rows` is a number of rows of the grid.

## Impact

- Frontend: `frontend/src/components/widgets.ts` (rows of the grid, span of the rows, unit of 120 px, no computed minimal height).
- Native widgets: `frontend/src/native/widgets/` keep their sizes. The charts keep their fixed height, so a card with a chart can be
  higher than its rows and make them grow.
- SDK: the documentation comments of `WidgetSize`, `WIDGET_ROWS`, `ResolvedWidgetSize` and `resolveWidgetSize` in `packages/sdk/src/`,
  then the generated reference in `docs/reference/sdk/`. No change of type or of validation.
- Tests: `frontend/test/widgets.test.ts`, `frontend/test/feature-widgets.test.ts` and the other widget tests that read `minHeightOf`, plus
  a new rule for the native widgets that draw a chart.
- Documentation: `docs/plugins/hooks-and-placement.md` (section Size and grid) and its example `docs/examples/typescript/widget-size.ts`,
  and `CHANGELOG.md`.
- No change to the Python integration or the WebSocket API.
