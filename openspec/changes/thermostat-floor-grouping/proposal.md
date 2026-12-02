# Proposal

## Why

The list of the Thermostats tab can be ordered by area or by name. In most homes each room has a single thermostat, so the list by
area shows a heading for every tile and gives little structure. Issue #14 asks for an order by floor, with the top floor first and the
rooms ordered inside each floor, which matches how people picture their home.

## What Changes

- Add a third order **By floor** to the list of the thermostats, next to **By area** and **By name**. It becomes the default order.
- In the list by floor, each floor of Home Assistant has a heading with its icon and its name. The floors are ordered from the top
  floor down (highest level first). Inside a floor, the thermostats are ordered by room name, then by thermostat name, and each tile
  shows the name of its room.
- The thermostats in an area without floor form a **No floor** group after the floors; the thermostats without area stay in the last
  **No area** group.
- The floors are ordered from the top floor down everywhere the dashboard orders by floor: the list by area and the thermostat selector
  of the side menu follow the same order as the list by floor (today they put the lowest floor first).
- The choice stays in the browser. A user who saved **By area** or **By name** keeps it; a user without a saved choice gets **By floor**.
- When no area of the thermostats is on a floor, the **By floor** choice is not offered and the list falls back to **By area**. When no
  thermostat has an area, the list keeps its current flat order by name, without choice.
- Translations of the new texts in English, French and German, and the user documentation of the list.

No breaking change: the API of the server and the plugin SDK do not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: the requirements on the list of the thermostats by area, on the choice of the order and on the thermostat
  selector change: a new order by floor becomes the default, and the floors are ordered from the top floor down.
- `dashboard-panel`: the requirement on the thermostat tiles changes: in the list by floor, a tile shows the name of its room.

## Impact

- Frontend: `frontend/src/thermostat-areas.ts` (grouping by floor, order of the floors, floor icon),
  `frontend/src/components/thermostat-list.ts` (third choice, default, floor sections, room on the tile),
  `frontend/src/shell-translations.ts` (new keys in three languages). The side menu selector reuses the shared order, so
  `frontend/src/components/side-menu.ts` needs no logic change.
- Tests: `frontend/test/thermostat-areas.test.ts`, `frontend/test/thermostat-list.test.ts`, and the selector order checked by the
  side menu tests.
- Documentation: `docs/user/dashboard.md` and `CHANGELOG.md`.
- Backend: none. The server already sends `floor_name` and `floor_level` as fallback; the live names, levels and icons of the floors
  come from `hass.floors`.
