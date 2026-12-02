# Tasks

## 1. Floor order shared by every view

- [x] 1.1 In `frontend/src/thermostat-areas.ts`, extract the floor comparison of `groupByArea` into one comparator that orders the
      floors with a level by level descending, then the floors without level by name, then the areas without floor; verify by updating
      `frontend/test/thermostat-areas.test.ts` so the area groups of the test house come first floor, then ground floor, then the
      office without floor, and running `npx vitest run frontend/test/thermostat-areas.test.ts`
- [x] 1.2 Update the selector order test (`selectorOptions` in `frontend/test/thermostat-areas.test.ts`, and the side menu selector test
      if it checks the order) so the thermostats of the first floor come before those of the ground floor; verify with
      `npx vitest run frontend/test/thermostat-areas.test.ts frontend/test/side-menu*.test.ts`
- [x] 1.3 Update the area-view heading order in `frontend/test/thermostat-list.test.ts` (top floor first) and in
      `docs/user/dashboard.md` say that the areas and the selector are ordered from the top floor down; verify with
      `npx vitest run frontend/test/thermostat-list.test.ts` and `npm run check:docs`

## 2. Grouping by floor

- [x] 2.1 Add `icon?: string | null` to `HaFloor` and a function that gives the icon of a floor: its own icon, else the default icon
      derived from its level (`mdi:home-floor-negative-1`, `mdi:home-floor-0` to `mdi:home-floor-3`, a generic floor icon otherwise);
      verify with unit tests for a floor with icon, levels -1 to 3, another level and no level
- [x] 2.2 Add `groupByFloor(thermostats, hass, language)` in TypeScript to `thermostat-areas.ts`: one group per floor (id, name, icon),
      ordered with the shared comparator, its thermostats ordered by area name then name and each carrying its area name; then a
      "no floor" group, then a "no area" group; plus a helper that tells whether any area is on a floor; verify with unit tests for top
      floor first, rooms ordered inside a floor, a floor without level, an area without floor, thermostats without area, the server
      fallback without `hass.areas`, and a live rename of a floor

## 3. List by floor in the Thermostats tab

- [x] 3.1 Add the translation keys `shell.thermostats.grouping.floor` and `shell.thermostats.no_floor` in English, French and German in
      `frontend/src/shell-translations.ts`; verify with the translation completeness test (`npx vitest run` on the translations test)
- [x] 3.2 In `frontend/src/components/thermostat-list.ts`, widen `Grouping` to `"floor" | "area" | "name"`, make `readGrouping` return
      `"area"` or `"name"` only when that exact value is stored and `"floor"` otherwise, and offer the three buttons in the order By
      floor, By area, By name; verify with tests for the default without storage, a stored `"area"` kept, a stored `"name"` kept, and a
      storage that throws
- [x] 3.3 Compute the effective grouping: when no area is on a floor, hide the By floor button and show the list by area, without
      rewriting the stored choice; keep the flat list by name without choice when no thermostat has an area; verify with tests for a
      home without floors (stored `"floor"` shows areas, two buttons) and a home without areas
- [x] 3.4 Render the list by floor: a section per floor with an `h3` holding the floor icon and name, a "No floor" section, the
      "No area" section last, and the New thermostat tile in its own section at the end; verify with tests on the headings, their order
      and a live rename of a floor in `hass.floors`
- [x] 3.5 Show the name of the room on each tile in the list by floor only (area icon and live area name), keeping the tile layout at
      360 px without horizontal overflow; verify with a test that the room line appears in the floor view and not in the area or name
      views, and check the tile at 360 px in the dev server
- [x] 3.6 Update `docs/user/dashboard.md`: the three choices with By floor as default, the floor headings from the top floor down, the
      room on each tile, the No floor group, and when By floor is not offered; add an entry under `## [Unreleased]` in `CHANGELOG.md`
      (Added: the order by floor, issue #14; Changed: the top floor first in the list by area and the selector); verify with
      `npm run check:docs`

## 4. Integration checks

- [x] 4.1 Run `npm test`, `npm run typecheck` and `npm run lint`, and verify they pass
- [x] 4.2 In the dev server with a Home Assistant that has floors, verify the list opens by floor with the top floor first, the choice
      is remembered after a reload, and the side menu selector lists the top floor first

## Workflow follow-up

- Archive the change after review, which syncs the deltas into `core-config-management` and `dashboard-panel`.
