# Design

## Context

See proposal.md for the motivation. Facts that shape the approach, checked on the devcontainer instance (HA 2026.11.0, fresh
load of `/vtherm`) and in the Home Assistant frontend sources:

- Defined in the panel: `ha-list-base`, `ha-list-nav`, `ha-list-item-button`, `ha-list` (legacy MWC list). Not defined:
  `ha-md-list`, `ha-md-list-item`, `ha-list-item`.
- `ha-sidebar` imports `ha-list-nav` and `ha-list-item-button` since frontend PR #51705 (2026-05-07, HA 2026.6). `ha-list-nav`
  extends `ha-list-base`, which registers itself, so the three elements are defined as soon as the sidebar is, before our panel
  draws.
- `ha-list-item-button` with `href` draws an inner `<a tabindex="-1">`. The host is the tab stop: the parent list gives the
  rows a roving tabindex, moves between them with the arrow keys, and on Enter or Space calls `activate()`, which clicks the
  inner `<a>`. Its `active` attribute is the row that keyboard navigation points at in a `virtual-focus` list. It is not the
  current page: the sidebar marks its current panel with its own `selected` class.
- The headline sits in `part="headline"`, styled `white-space: nowrap; text-overflow: ellipsis`. Documented parts and custom
  properties: `base`, `start`, `content`, `headline`, `end`, `--ha-row-item-padding-inline`, `--ha-row-item-padding-block`,
  `--ha-row-item-gap`, `--ha-row-item-min-height`. The inner structure changed between 2026.11 (the `<a>` is `part="base"`) and
  the current frontend (`<div part="base">` holding `<a part="control">`).

## Goals / Non-Goals

**Goals:**

- One rendering on HA 2026.6 and later, which looks like the Home Assistant sidebar, and the same links as today before that.
- Styling that survives the internal changes of `ha-list-item-button` between Home Assistant versions.

**Non-Goals:**

- The thermostat selector (`ha-selector` or `<select>`) is unchanged.
- No change to `navigation.ts`, to the statuses (`statusView`) or to which entries the menu lists.
- `ha-gauge` and `ha-progress-bar` (lazily loaded in Home Assistant) stay out of this change.

## Decisions

### `ha-list-base` per section, inside our own `<nav>`

Each section is an `ha-list-base` (host `role="list"`, roving tabindex) labelled by its heading with `aria-labelledby`, inside
the existing `<nav aria-label>`. `ha-list-nav` would add one `<nav>` landmark per section inside ours, which a screen reader
announces as several navigation regions. Headings cannot go inside one list spanning all sections, because a list only holds
list items. The cost: arrow keys move within one section, and Tab goes to the next section. That matches the sidebar, whose two
groups are two lists.

The native path is used when `isDefined("ha-list-base") && isDefined("ha-list-item-button")`. No waiting: both are defined
before the panel draws on every version that has them.

### Drop the `ha-md-list-item` path

It is dead on HA 2026.11, and on older versions it depended on whether a settings page had been opened first. Keeping it would
add a third rendering, mocks and tests for a component that Home Assistant no longer ships. Before 2026.6 the menu draws its
plain links, as it already does in practice.

### Current entry: our class and `aria-current`, not `active`

The current entry gets the `current` class and `aria-current="page"` on the host. The `active` property of `ha-list-item-button`
is never set, so the keyboard pointer of the list keeps its meaning. The host style gives the accent color (`color:
var(--primary-color)`, inherited by the slotted icon and title), the background `var(--secondary-background-color)` and a 3 px
inline-start bar (inset `box-shadow`, so the content does not move). This is what the fallback links show today.

### Styling through the host, documented parts and custom properties only

- `off` entry: `color: var(--secondary-text-color)` on the host. Padding stays the default, so the entry is aligned with the
  others (rule of the `config-section-status` spec, issue #20).
- Wrapping titles: `ha-list-item-button::part(headline) { white-space: normal; overflow-wrap: anywhere; }`. `headline` is a
  documented part. Without it, long French and German titles would be cut with an ellipsis next to the status.
- Touch target: the default `--ha-row-item-min-height` is 48 px, above the 44 px of the "Cibles tactiles" requirement.
- No selector of the inner structure (`a`, `.base`), which changed between versions.

### Clicks go through `followLink` on the host

The host keeps `@click=${(event) => followLink(this, event, item.path)}`. A plain click, and the click of `activate()` on Enter,
reach the host from the inner `<a>` (composed events), and `followLink` cancels the browser navigation and sends
`vtherm-navigate`, so the drawer closes as today. Ctrl, Shift or Meta clicks are left to the browser, which opens a new tab, and
a middle click fires no `click` event. The `<a>` keeps its real `href` for that.

### Drawer focus

`panel.ts` looks for the element to focus with `a, select, ha-md-list-item, ha-selector`. It becomes `a, select,
ha-list-item-button, ha-selector`, and still prefers `[aria-current="page"]`. Focusing the host works because the list gives
every row a tabindex (0 or -1).

### SDK: optional list controls

`HA_CONTROLS` drops `ha-md-list-item` and adds `ha-list-base` and `ha-list-item-button`, both in `OPTIONAL_CONTROLS`, so
`isComplete` and the `whenDefined` wait ignore them, as for `ha-progress-button`. `MOCKED_HA_CONTROLS` follows. The simulated
elements are the generic `Mock` element: tests read `href`, classes, `aria-current` and the slotted content from the light DOM.
The mock does not simulate the roving tabindex or `activate()`.

## Risks / Trade-offs

- [Home Assistant changes `ha-list-item-button` again] → only documented parts and custom properties are used, and the fallback
  takes over if the element disappears. The visual check on the devcontainer instance is part of the tasks.
- [`::part(headline)` disappears] → titles get cut with an ellipsis, but the full title stays in the accessible name. Acceptable
  degradation.
- [One tab stop per section instead of one per entry] → a change for keyboard users, and the same model as the Home Assistant
  sidebar. Enter still opens the entry.
- [Merge conflict with the fix of issue #20] → that fix edits the same styles and test. This change is rebased on it after it is
  merged, and its `ha-md-list-item.off` rule disappears with the path.
- [SDK consumers that read `defined["ha-md-list-item"]`] → a type error after the upgrade, noted as breaking in the changelog.
  No known plugin reads it.

## Migration Plan

No data migration. Ship the SDK and the dashboard together, as usual. Rollback is a revert: the fallback links stay in the code.
