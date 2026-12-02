# Proposal

## Why

The left menu draws its entries with `ha-md-list-item` when Home Assistant defines it, and plain `<a>` links otherwise. Home
Assistant removed `ha-md-list` and `ha-md-list-item` in October 2026 (frontend PR #54569, in HA 2026.11), so on current Home
Assistant the native path is dead. On older versions it was not reliable either: no page that is always loaded defines
`ha-md-list-item`, so the menu changed look depending on whether a settings page had been opened before the dashboard.

Since HA 2026.6 (frontend PR #51705), Home Assistant draws its own sidebar with the new list components: `ha-list-nav`, built
on `ha-list-base`, holding `ha-list-item-button` rows. The sidebar is on every page, so these elements are always defined in the
panel of the dashboard: the menu can look and behave
like the sidebar of Home Assistant on every recent version.

The same removal slows the dashboard down: the SDK loader `ensureHaControls` waits for every component of `HA_CONTROLS`,
`ha-md-list-item` included, so on HA 2026.11 it always runs to its 10 s timeout, and a page opened directly can show its waiting
state that long.

## What Changes

- The left menu (`vtherm-side-menu`) draws each section as an `ha-list-base` of `ha-list-item-button` entries with an `href`
  when both elements are defined (HA 2026.6 and later). Otherwise it draws its plain links, as now. The `ha-md-list-item` path
  is removed.
- The new list keeps what the menu shows today: icon, title, status at the right with its spoken text, the active highlight
  (accent color and bar), the secondary color of an `off` entry with no extra indentation, and titles that wrap instead of being
  cut with an ellipsis.
- The phone drawer keeps its behavior: on opening, the focus goes to the active entry, whichever rendering is used; choosing
  an entry closes it.
- SDK: `ha-md-list-item` leaves `HA_CONTROLS` and `MOCKED_HA_CONTROLS`. `ha-list-base` and `ha-list-item-button` join them as
  optional controls that the loader does not wait for, so the loader no longer waits for a component that the running Home
  Assistant does not have. `defineHaControlMocks` simulates both. **BREAKING** (SDK, minor): the `HaControl` type and the
  `defined` record of `haControlsStatus()` no longer have the `ha-md-list-item` key.
- Docs that name `ha-md-list-item` as the menu component are updated.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: a new requirement, "Menu de gauche dessiné avec la liste de navigation de Home Assistant", states which
  Home Assistant components draw the menu, the fallback, and that both renderings look and behave the same (highlight, statuses,
  wrapping titles, new tab, keyboard, drawer focus). The requirement "Menu de gauche" is unchanged.
- `ui-plugin-sdk`: the requirement "Chargeur des composants de Home Assistant" states that the loader does not wait for the
  components that not every supported version of Home Assistant has; "Composants Home Assistant dans le harnais de test" adds
  the simulated list components.

## Impact

- Frontend: `frontend/src/components/side-menu.ts` (rendering and styles), `frontend/src/panel.ts` (focus of the drawer).
- SDK: `packages/sdk/src/ha-controls.ts`, `packages/sdk/src/testing.ts`, their tests, and the generated reference in
  `docs/reference/sdk/`.
- Tests: `frontend/test/side-menu-status.test.ts`, `packages/sdk/test/ha-controls.test.ts`.
- Docs: `docs/contributing/code-conventions.md`, `docs/plugins/theming.md`, `CHANGELOG.md`.
- Coordination: the fix of issue #20 (change `disabled-feature-indentation`, branch `fix/disabled-feature-indentation`) edits
  the same styles of `side-menu.ts` and the same test. This change is rebased on it once it is merged, and keeps its rule: an
  `off` entry is aligned with the others.
- Out of scope (found while checking `isDefined` calls on HA 2026.11): `ha-gauge` and `ha-progress-bar` exist in Home Assistant
  but are loaded lazily and are not defined in the panel, so the overview gauge and bar always use their fallback. That is a
  separate change.
