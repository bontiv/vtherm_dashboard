# Design

## Context

See `proposal.md` - Why. Following `remove-core-auto-start-stop` and `remove-core-heating-failure` on `feat/vtherm-v13-cleanup`, only one deprecation notice remains in the dashboard: `core.tab.type` ("Underlyings") for `thermostat_over_climate` thermostats, which warns about the `"Follow underlying temp change"` switch and links to `jmcollin78/vtherm_climate_replication`.

Today that notice is wired via:
- `REPLACING_ADDONS.climateReplication` and `deprecation` on the `core` `type` entry of `TAB_DEFINITIONS` in `frontend/src/native/tab-definitions.ts`.
- `"deprecated.notice"` in `PLUGIN_TEXTS.core` (`scripts/native-texts.ts`), compiled into `frontend/src/native/catalogs/core.ts`.
- Generic deprecation infrastructure: `frontend/src/components/deprecation-notice.ts` (`DeprecationNotice`, `addonPath`, `renderDeprecation`), `FeatureControl.notice` (`frontend/src/components/contribution-host.ts`), `panel.ts`, `native-tab.ts`, `TabDefinition.deprecation`, `shell-translations.ts` (`"deprecated.link"`), and `frontend/test/deprecation-notice.test.ts`.
- Documentation in `docs/user/configuration.md` and `docs/plugins/native-plugins.md`.

## Goals / Non-Goals

**Goals:**

- Remove the `"Follow underlying temp change"` deprecation notice from `core.tab.type`, along with `REPLACING_ADDONS.climateReplication`, `"deprecated.notice"` in `core`, and its user/plugin documentation references.
- Retain the generic internal deprecation mechanism intact so future Versatile Thermostat core deprecations can declare `deprecation` on a `TabDefinition` without rebuilding the infrastructure.

**Non-Goals:**

- Removing `frontend/src/components/deprecation-notice.ts`, `frontend/test/deprecation-notice.test.ts`, `TabDefinition.deprecation`, `Deprecation`, `FeatureControl.notice`, `deprecated.link` in `shell-translations.ts`, or deprecation rendering in `panel.ts` / `native-tab.ts` / `contribution-host.ts`.
- Modifying `tests/data/plugins.json`, `@vtherm/dashboard-sdk`, or any Python backend module.

## Decisions

### Remove only the `core.tab.type` deprecation binding and `core` `"deprecated.notice"` key while keeping the deprecation mechanism

- **Choice**: Delete the `deprecation` callback from the `core` `type` tab in `frontend/src/native/tab-definitions.ts`, remove `climateReplication` from `REPLACING_ADDONS` (leaving `export const REPLACING_ADDONS: Record<string, string> = {};` as an empty map ready for future entries without stale slug strings), remove `"deprecated.notice"` from `PLUGIN_TEXTS.core` in `scripts/native-texts.ts`, and regenerate `frontend/src/native/catalogs/core.ts` (`npm run catalogs:generate`).
- **Rationale**: Versatile Thermostat 13 removed the `"Follow underlying temp change"` feature, so no active native tab is deprecated. Keeping `deprecation-notice.ts`, `TabDefinition.deprecation`, `FeatureControl.notice`, `deprecated.link`, and `deprecation-notice.test.ts` preserves a tested, low-footprint internal mechanism for any future core deprecations without leaving dead user-facing notices or stale catalog strings in `core.ts`.
- **Alternative considered**: Deleting the entire deprecation subsystem (`deprecation-notice.ts`, `TabDefinition.deprecation`, `FeatureControl.notice`, `deprecated.link`, and `deprecation-notice.test.ts`). Rejected to preserve the generic mechanism for future core deprecations.

### Keep `deprecation-notice.test.ts` and update `native-tabs.test.ts`

- **Choice**: Leave `frontend/test/deprecation-notice.test.ts` unchanged (it tests the retained generic `renderDeprecation` and `addonPath` helpers using example add-on slugs). Update `frontend/test/native-tabs.test.ts` so `the deprecated features of the core` asserts that `TAB_DEFINITIONS` declares no deprecations (`addons(...)` equals `{}` for climate, switch, valve, and central), and replace `the notice of the switch that follows the underlying temperature` with an assertion that `core.tab.type` renders no `.deprecation` element for `over_climate`, `over_switch`, or `over_valve`.
- **Rationale**: Ensures both that no deprecated notice leaks onto `core.tab.type` and that the retained generic deprecation component remains covered by unit tests.

### Update user and plugin documentation consistently

- **Choice**:
  - In `docs/user/configuration.md`: remove the `Deprecated features` link from the `Underlyings` row of the General settings table and remove the `## Deprecated features` section (since no user-facing deprecated features remain).
  - In `docs/plugins/native-plugins.md`: in `### The deprecated features`, remove the sentence stating that the Underlyings tab of a thermostat over a climate (`"Follow underlying temp change"` / `jmcollin78/vtherm_climate_replication`) declares a deprecation, and note that currently no native tab declares one while keeping the technical documentation of `TabDefinition.deprecation` and `deprecated.notice`.
- **Rationale**: User documentation only lists active warnings, while contributor/plugin documentation accurately reflects the retained internal mechanism and its current empty state.

## Risks / Trade-offs

- **Unused `"deprecated.link"` shell translation and `deprecation-notice.ts` in the bundle until a new deprecation is added** -> Minimal bundle size impact (`deprecation-notice.ts` is ~40 lines and `"deprecated.link"` is one short string per language), and `frontend/test/deprecation-notice.test.ts` keeps it exercised and free of regressions.
- **No `deprecated.notice` key in `core.ts` while `TabDefinition.deprecation` still exists** -> Safe because no `TabDefinition` returns a `Deprecation` object, so neither `native-tab.ts` nor `panel.ts` looks up `"deprecated.notice"` at runtime. Any future tab adding `deprecation` must also add `"deprecated.notice"` to its plugin entry in `scripts/native-texts.ts`.
