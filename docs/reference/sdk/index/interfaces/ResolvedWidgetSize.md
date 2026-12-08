[**@vtherm/dashboard-sdk**](../../index.md)

***

# Interface: ResolvedWidgetSize

The size of a widget once resolved: both values are given.

## Properties

### columns

> `readonly` **columns**: `NonNullable`\<`1` \| `2` \| `3` \| `"full"` \| `undefined`\>

How many columns the widget takes, or `full` for the whole row.

***

### rows

> `readonly` **rows**: `NonNullable`\<`1` \| `2` \| `3` \| `undefined`\>

How many rows of 120 px of the grid the widget takes. 1 when the widget declares none. A row grows when the card is higher.
