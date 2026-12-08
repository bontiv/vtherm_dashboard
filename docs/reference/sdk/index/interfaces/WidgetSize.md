[**@vtherm/dashboard-sdk**](../../index.md)

***

# Interface: WidgetSize

The size of a widget in the grid of its page. Without it, a widget takes one column and one row.

- `columns`: how many columns of the grid it takes (a column is at least 280 px wide), or `full` for the whole row. A width larger
  than the grid is reduced to the grid, and a narrow screen has one column.
- `rows`: how many rows of the grid it takes. A row is 120 px high, room for a heading and one state or value: one row is 120 px,
  two rows 256 px and three rows 392 px, gaps included. The widgets of one row that follow a widget of two rows stack beside it. A row
  grows when a card is higher than its rows, so nothing is cut. A widget that draws a chart declares 2 rows or more; a widget of a
  single state or value keeps one row.

## Properties

### columns?

> `readonly` `optional` **columns?**: `1` \| `2` \| `3` \| `"full"`

How many columns the widget takes, or `full` for the whole row. 1 by default.

***

### rows?

> `readonly` `optional` **rows?**: `1` \| `2` \| `3`

How many rows of 120 px of the grid the widget takes. 1 by default. A widget that draws a chart declares 2 or more.
