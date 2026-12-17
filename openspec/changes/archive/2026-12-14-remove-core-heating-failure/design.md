# Design

## Context

See `proposal.md` - Why. In `vtherm-13-compat` and `remove-core-auto-start-stop`, the dashboard shifted its target compatibility range to Versatile Thermostat `>=13.0,<14.0`, pointed `external-refs.txt` to `v13`, and removed `core_auto_start_stop`. Versatile Thermostat 13 is also delegating heating failure detection to the external `vtherm_heating_failure_detection` plugin (which preserves the `heating_failure_detection_manager` runtime attribute contract on `climate` entities, including `heating_failure_state` and `cooling_failure_state`).

Today `vtherm_dashboard` still registers `core_heating_failure` across backend (`const.py`, `native_plugins.py`, `config_flow_driver.py`, `vtherm-config-schemas.json`), frontend (`tab-definitions.ts`, `field-diagrams.ts`, `plugins/core_heating_failure.ts`, `widgets/core_heating_failure.ts`, `catalogs/core_heating_failure.ts`, `widgets/ids.ts`, `widgets/runtime.ts`), and catalog generation scripts (`scripts/native-texts.ts`, `scripts/widget-texts.ts`).

## Goals / Non-Goals

**Goals**

- Remove the `core_heating_failure` native plugin, its thermostat and central configuration tabs (`core_heating_failure.tab.main`, `core_heating_failure.general.main`), its overview widget (`core_heating_failure.widget.failure`), its deprecation notice, and its config-flow driver step cleanly.
- Remove `STEP_HEATING_FAILURE_DETECTION_SCHEMA`, `STEP_CENTRAL_HEATING_FAILURE_DETECTION_SCHEMA`, and `use_heating_failure_detection_feature` from `vtherm-config-schemas.json` and regenerate `frontend/src/native/catalogs/core.ts` without heating-failure texts.
- Keep failure alert detection (`heating_failure_detection_manager.heating_failure_state` and `cooling_failure_state`) in `core.widget.summary` (`frontend/src/native/widgets/home.ts`, `frontend/src/native/widgets/core_overview.ts`, `scripts/widget-texts.ts`).
- Keep `"failure"` in `@vtherm/dashboard-sdk` (`DIAGRAM_IDS`) and `frontend/src/components/diagrams/features.ts`, while removing native field bindings from `frontend/src/native/field-diagrams.ts`.

**Non-Goals**

- Removing the `"Follow underlying temp change"` deprecation notice on `core.tab.type` (`REPLACING_ADDONS.climateReplication`) or changing `vtherm_heating_failure_detection` in the add-ons catalog (`tests/data/plugins.json`).
- Breaking `@vtherm/dashboard-sdk` public exports (`DIAGRAM_IDS` stays unchanged).
- Modifying `../versatile_thermostat` in this repository.

## Decisions

### Delete `core_heating_failure` completely and remove its schemas from `vtherm-config-schemas.json`

`core_heating_failure` is deleted from `NATIVE_PLUGIN_IDS`, `NATIVE_PLUGIN_ORDER`, `TAB_ORDER`, `FLOW_TABS`, `TAB_DEFINITIONS`, and `plugins/` / `widgets/` / `catalogs/`, and `STEP_HEATING_FAILURE_DETECTION_SCHEMA`, `STEP_CENTRAL_HEATING_FAILURE_DETECTION_SCHEMA`, and `use_heating_failure_detection_feature` are removed from `vtherm-config-schemas.json`.
- **Rationale**: Versatile Thermostat 13 is removing core heating failure detection alongside auto-start/stop, and `vtherm_heating_failure_detection` provides its own integration configuration and binary sensor. Keeping dead native plugin entries and embedded schemas would expose unusable tabs and generate unused translations in `core.ts`.
- **Alternative considered**: Keeping `STEP_HEATING_FAILURE_DETECTION_SCHEMA` in `vtherm-config-schemas.json` until VTherm `v13` drops it so `test_schema_drift.py` stays green immediately. Rejected because `vtherm-config-schemas.json` drives `fieldsOfPlugin("core")` in catalog generation (`use_heating_failure_detection_feature`) and `SchemaName` typing in TypeScript; aligning `vtherm-config-schemas.json` now matches the target VTherm 13 contract cleanly.

### Keep feature widget placement chain intact without re-anchoring

`core_heating_failure.widget.failure` was the final widget in the feature widget chain (`placement: { after: FEATURE_WIDGET_IDS.lock }`), and `core.widget.devices` uses `placement: { last: true }`.
- **Rationale**: Removing `FEATURE_WIDGET_IDS.failure` leaves `window -> motion -> overpowering -> lock` intact with no downstream widget needing re-anchoring.

### Preserve `core.widget.summary` failure alerts and SDK `"failure"` diagram

- `alertOf` in `frontend/src/native/widgets/home.ts`, `SummaryWidget` in `frontend/src/native/widgets/core_overview.ts`, and `widget.summary.heating_failure` / `widget.summary.cooling_failure` in `scripts/widget-texts.ts` remain unchanged because `vtherm_heating_failure_detection` publishes `heating_failure_detection_manager` attributes under the same keys.
- `DIAGRAM_IDS` (`packages/sdk`) and `failure` in `frontend/src/components/diagrams/features.ts` remain untouched, while `heating_failure_threshold`, `cooling_failure_threshold`, `heating_failure_detection_delay`, and `temperature_change_tolerance` are removed from `FIELD_DIAGRAMS` (`frontend/src/native/field-diagrams.ts`).
- `featureAttributes.failure`, `FailureAttributes`, `FailureTracking`, and `trackingOf` in `frontend/src/native/widgets/runtime.ts` are removed because their only consumer was `FailureWidget`.

### Remove feature-switch deprecation tests while retaining `core.tab.type` deprecation mechanism

- In `frontend/test/panel-config.test.ts`, the `the deprecated features of the core` suite exercised `core_heating_failure.tab.main` and `core_heating_failure.general.main` (now removed). Feature-card deprecation rendering (`FeatureDeprecation` in `panel.ts` / `contribution-host.ts`) stays available until `remove-follow-underlying-deprecation` evaluates overall deprecation cleanup, while `panel-config.test.ts` drops the `core_heating_failure` routes and `native-tabs.test.ts` updates `addons()` to assert only `type: "jmcollin78/vtherm_climate_replication"`.

## Risks / Trade-offs

- **Temporary `test_schema_drift.py` failure against current `../versatile_thermostat` (`v13` at `27ca56f`)** -> Expected until VTherm `v13` removes `STEP_HEATING_FAILURE_DETECTION_SCHEMA`, `STEP_CENTRAL_HEATING_FAILURE_DETECTION_SCHEMA`, and `use_heating_failure_detection_feature` from `config_schema.py`. Documented in `tasks.md` so verification runs non-drift pytest suites cleanly and flags `test_schema_drift.py` until VTherm `v13` lands that removal.
- **Future removal of `feature_heating_failure_detection_manager.py` in VTherm `v13`** -> `frontend/test/diagrams.test.ts` currently asserts `existsSync` on `diagram.source` for every `DIAGRAM_IDS` entry in `../versatile_thermostat`. Once VTherm `v13` deletes `feature_heating_failure_detection_manager.py`, `diagrams.test.ts` will need to exempt legacy SDK-retained diagrams or adjust that check.
- **Third-party plugins anchoring on `core_heating_failure.*`** -> Mitigated by `on_missing` fallback in the plugin loader and explicit **For plugin authors** migration guidance in `CHANGELOG.md`.

## Migration Plan

No config entry migration is needed in `vtherm_dashboard`. Rebuilding the frontend (`npm run build`) refreshes the static JS modules in `www/` without `plugins/core_heating_failure.js`. Users migrate heating failure detection to `jmcollin78/vtherm_heating_failure_detection` from the VT Add-ons catalog.
