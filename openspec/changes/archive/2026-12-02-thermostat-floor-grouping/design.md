# Design

## Context

`frontend/src/thermostat-areas.ts` builds the groups that the list and the side menu selector show. `groupByArea` resolves the place of
each thermostat (area, floor, floor level) from the live registries `hass.areas` and `hass.floors`, with the names that the server read
(`area_name`, `floor_name`, `floor_level`) as fallback when `hass` has no registry. It orders the areas by floor level ascending, then
floors without level, then areas without floor, then by area name. `selectorOptions` flattens these groups for the selector.

`frontend/src/components/thermostat-list.ts` keeps a `Grouping` (`"area" | "name"`) in `localStorage` under
`vtherm_dashboard.thermostat_list.grouping`, defaulting to `"area"`, and renders either area sections or a flat list by name. When
`hasNoArea` is true, it renders a flat list without the choice.

See proposal.md for the motivation and the specs of this change for the expected behavior.

## Goals / Non-Goals

**Goals:**

- One shared ordering of the floors (top floor first) used by the three views that order by floor: the list by floor, the list by area
  and the selector.
- Keep the grouping logic in `thermostat-areas.ts`, without drawing, so it stays unit-tested apart from the component.

**Non-Goals:**

- No change of the server API: the fallback keeps `floor_name` and `floor_level` only, without floor icon or floor id.
- No room subheadings inside a floor section; the room is shown on the tile.
- No change of the label of the selector (`area · name`).

## Decisions

### Floor order: one comparator, descending level

Extract the floor comparison of `groupByArea` into a shared comparator: floors with a level by level **descending**, then floors without
level by name, then "no floor". `groupByArea` and the new `groupByFloor` both use it, so the list by area and the selector follow the
same order as the list by floor. Alternative considered: descending only in the list by floor, ascending elsewhere. Rejected because the
same home would then be shown in two opposite orders on the same tab.

### `groupByFloor` beside `groupByArea`

Add `groupByFloor(thermostats, hass, language): FloorGroup[]` to `thermostat-areas.ts`. It reuses `placeOf` and returns, in order:

- one group per floor, with `floorId`, `name`, `icon` and the thermostats ordered by area name then thermostat name, each paired with the
  name of its area (the tile needs it);
- a "no floor" group (`floorId: null`, `kind: "no-floor"`) for the thermostats whose area has no floor;
- a "no area" group (`kind: "no-area"`) for the thermostats without area.

A helper `hasFloor(groups)` (or an equivalent check on the area groups) tells whether any area is on a floor, so the component can hide
the choice. Alternative considered: deriving the floor groups in the component from `groupByArea`. Rejected because it would move
sorting into the component, which is the part that is hard to unit-test.

### Floor icon

Add `icon?: string | null` to `HaFloor`, as Home Assistant's floor registry carries it. The heading uses the floor icon, otherwise a
default derived from the level as Home Assistant does (`mdi:home-floor-negative-1`, `mdi:home-floor-0` … `mdi:home-floor-3`, and a
generic floor icon for other levels or no level). In the server fallback, where no icon is known, the default icon is used.

### Grouping value and stored choice

Widen `Grouping` to `"floor" | "area" | "name"`. `readGrouping` returns `"area"` or `"name"` when that exact value is stored, and
`"floor"` otherwise (no value, unknown value, or storage refused). The stored key and the stored values of existing users do not change,
so a saved `"area"` or `"name"` is kept. Alternative considered: a new storage key to reset everyone to the new default. Rejected
because it would discard a choice the user made explicitly.

### Effective grouping

The component computes the effective grouping at render: if no thermostat has an area → flat by name, without the choice (unchanged);
else if the chosen grouping is `"floor"` and no area is on a floor → `"area"`, and the choice offers only `area` and `name`. The stored
value is not rewritten in that case, so adding floors later in Home Assistant brings back the floor view.

### Rendering the list by floor

Each floor group is a `<section>` with an `h3` holding the floor icon and name, reusing the existing heading styles. Tiles reuse
`renderTiles`; a tile gets an optional area line (area icon from `hass.areas` or the default area icon, plus the area name) shown only
in the floor view. The "No floor" heading uses a dedicated translated title, and "No area" keeps `shell.thermostats.no_area` and its
icon. The tile "New thermostat" stays in its own section at the end, as in the area view.

### Translations

New keys in `frontend/src/shell-translations.ts`, in English, French and German: `shell.thermostats.grouping.floor` ("By floor",
"Par étage", "Nach Etage") and `shell.thermostats.no_floor` ("No floor", "Aucun étage", "Keine Etage").

## Risks / Trade-offs

- [The selector and the list by area change order for existing users: the top floor now comes first] → Called out in the changelog and in
  the user documentation; it follows the issue's request and keeps one order across the tab.
- [A home whose floors have no level gets an order by floor name only] → Same rule as today for floors without level; the documentation
  says that the order follows the levels set in Home Assistant.
- [The server fallback has no floor id, so two floors with the same name would merge] → Same limit as the current area view, which
  already uses the floor name as id in the fallback; the live registries of `hass` are the normal path.
- [Showing the room on each tile adds a line to every tile in the floor view] → The line is short and secondary; it replaces the room
  headings that the area view needs, so the floor view stays more compact overall.

## Migration Plan

No data migration. The stored choice keeps its key and values. Rolling back restores the two-choice list; a stored `"floor"` would then
be read as the default `"area"`, as any unknown value is today.
