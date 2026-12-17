# Proposal

## Why

Versatile Thermostat 13 removes the core `"Follow underlying temp change"` feature in favor of the standalone `vtherm_climate_replication` plugin. Showing a deprecation notice for that removed switch on the `core.tab.type` ("Underlyings") tab of `over_climate` thermostats is now obsolete and misleading.

## What Changes

- Remove the `"Follow underlying temp change"` deprecation notice from the `core` `type` tab (`core.tab.type` for `thermostat_over_climate`) in `frontend/src/native/tab-definitions.ts`, and remove `REPLACING_ADDONS.climateReplication` (leaving `REPLACING_ADDONS` empty while retaining the generic deprecation mechanism).
- Remove the `"deprecated.notice"` translation key from `PLUGIN_TEXTS.core` in `scripts/native-texts.ts` and regenerate `frontend/src/native/catalogs/core.ts` (`npm run catalogs:generate`).
- Keep the generic internal deprecation mechanism (`frontend/src/components/deprecation-notice.ts`, `TabDefinition.deprecation`, `FeatureControl.notice` in `frontend/src/components/contribution-host.ts`, `panel.ts`, `native-tab.ts`, `shell-translations.ts` `deprecated.link`, and `frontend/test/deprecation-notice.test.ts`) intact for potential future core deprecations.
- Update `frontend/test/native-tabs.test.ts` to assert that `core.tab.type` (for `over_climate`, `over_switch`, and `over_valve`) and all other native tabs show no deprecation notice.
- Update `docs/user/configuration.md` (remove the `Deprecated features` section and its reference in the `Underlyings` table row) and `docs/plugins/native-plugins.md` (remove the reference to `"Follow underlying temp change"` / `jmcollin78/vtherm_climate_replication` while keeping the description of the generic `deprecation` mechanism), and record the change in `CHANGELOG.md`.

**BREAKING**: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-native-plugins`: remove the `"Follow underlying temp change"` deprecation notice requirement (`Notice on the switch that follows the underlying temperature`) and the replacing-plugin link requirement (`Link to the replacing plugin`) since no native tab is deprecated.

## Impact

- Frontend: `frontend/src/native/tab-definitions.ts`, `frontend/src/native/catalogs/core.ts`.
- Scripts: `scripts/native-texts.ts`.
- Tests: `frontend/test/native-tabs.test.ts`.
- Documentation & changelog: `docs/user/configuration.md`, `docs/plugins/native-plugins.md`, `CHANGELOG.md`.
- No changes to the Python backend, `@vtherm/dashboard-sdk`, `deprecation-notice.ts`, `contribution-host.ts`, `panel.ts`, `native-tab.ts`, or `tests/data/plugins.json`.
