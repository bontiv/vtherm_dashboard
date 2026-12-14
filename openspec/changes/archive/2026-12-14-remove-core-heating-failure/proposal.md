# Proposal

## Why

Versatile Thermostat 13 is moving heating failure detection out of the core into the standalone `vtherm_heating_failure_detection` plugin (removing `STEP_HEATING_FAILURE_DETECTION_SCHEMA`, `STEP_CENTRAL_HEATING_FAILURE_DETECTION_SCHEMA`, `use_heating_failure_detection_feature`, and the `heating_failure_detection` config-flow step). Keeping the deprecated `core_heating_failure` native plugin in `vtherm_dashboard` duplicates the external plugin UI and leaves dead configuration tabs and feature widgets once VTherm 13 removes core heating failure detection.

## What Changes

- **BREAKING**: Remove the native UI plugin `core_heating_failure` (`core_heating_failure.tab.main`, `core_heating_failure.general.main`, and `core_heating_failure.widget.failure`) from the dashboard:
  - Remove `"core_heating_failure"` from `NATIVE_PLUGIN_IDS` (`custom_components/vtherm_dashboard/const.py`) and `NATIVE_PLUGIN_ORDER` (`custom_components/vtherm_dashboard/native_plugins.py`).
  - Remove `"heating_failure_detection"` from `TAB_ORDER` (`custom_components/vtherm_dashboard/config_flow_driver.py`) and `FLOW_TABS` (`frontend/src/native/tab-definitions.ts`), remove the `core_heating_failure` entry from `TAB_DEFINITIONS`, remove `REPLACING_ADDONS.heatingFailure`, and remove `"temperature_change_tolerance"` and `"failure_detection_enable_template"` from `ADVANCED_FIELDS`.
  - Delete `frontend/src/native/plugins/core_heating_failure.ts`, `frontend/src/native/widgets/core_heating_failure.ts`, and `frontend/src/native/catalogs/core_heating_failure.ts`.
  - Remove `FEATURE_WIDGET_IDS.failure` (`frontend/src/native/widgets/ids.ts`), `FailureTracking`, `FailureAttributes`, `trackingOf`, and `featureAttributes.failure` (`frontend/src/native/widgets/runtime.ts`), and remove the four heating-failure entries from `FIELD_DIAGRAMS` (`frontend/src/native/field-diagrams.ts`).
  - Remove `FAILURE_WIDGET_TEXTS`, `DEPRECATED_FEATURE`, the `core_heating_failure` plugin texts, and the heating-failure entries (`use_heating_failure_detection_feature`, `use_heating_failure_detection_central_config`, `heating_failure_threshold`, `cooling_failure_threshold`, `heating_failure_detection_delay`, `temperature_change_tolerance`, `failure_detection_enable_template`) from `scripts/widget-texts.ts` and `scripts/native-texts.ts`, then regenerate `frontend/src/native/catalogs/core.ts` (`npm run catalogs:generate`).
- Keep the failure alert readings (`heating_failure_detection_manager.heating_failure_state` and `cooling_failure_state`) in `core.widget.summary` (`frontend/src/native/widgets/home.ts`, `frontend/src/native/widgets/core_overview.ts`, `scripts/widget-texts.ts`, `frontend/src/native/catalogs/core.ts`), because the external `vtherm_heating_failure_detection` plugin preserves that runtime attribute contract.
- Keep the `"failure"` diagram in `@vtherm/dashboard-sdk` (`DIAGRAM_IDS`) and `frontend/src/components/diagrams/features.ts` so the SDK public contract is not broken, while removing native field bindings from `FIELD_DIAGRAMS`.
- Keep the `"Follow underlying temp change"` deprecation notice (`core.tab.type` for `over_climate`, `REPLACING_ADDONS.climateReplication`) untouched; it is handled in the dedicated `remove-follow-underlying-deprecation` change.
- Remove `STEP_HEATING_FAILURE_DETECTION_SCHEMA`, `STEP_CENTRAL_HEATING_FAILURE_DETECTION_SCHEMA`, and `use_heating_failure_detection_feature` from `custom_components/vtherm_dashboard/vtherm-config-schemas.json` (aligned with the planned VTherm 13 core removal; `tests/test_schema_drift.py` remains red against `../versatile_thermostat` until VTherm `v13` drops those schemas).
- Update frontend tests (`frontend/test/support/native-host.ts`, `frontend/test/native-plugins.test.ts`, `frontend/test/native-tabs.test.ts`, `frontend/test/native-widgets.test.ts`, `frontend/test/feature-widgets.test.ts`, `frontend/test/narrow-styles.test.ts`, `frontend/test/native-help.test.ts`, `frontend/test/native-help-texts.test.ts`, `frontend/test/panel-config.test.ts`) and update `docs/plugins/native-plugins.md`, `docs/user/dashboard.md`, `docs/user/configuration.md`, `docs/contributing/config-flow-driver.md`, and `CHANGELOG.md`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: removing core heating failure detection drops it from the list of sections supporting central configuration inheritance.
- `core-native-plugins`: removing `core_heating_failure` updates the list of native plugins, the tab menu order, the feature switches and off-state feature tabs, the feature widget list, and removes the heating-failure deprecation notice and link while keeping the `Follow underlying temp change` notice.
- `overview-widgets`: removing `core_heating_failure.widget.failure` removes the heating failure feature widget requirement and updates the feature widgets order and count to four (`window`, `motion`, `overpowering`, `lock`), while keeping failure alerts in `core.widget.summary`.
- `field-help`: removing the native heating-failure fields updates the feature-diagrams binding scenario to omit heating failure threshold, delay, and tolerance bindings while retaining the `"failure"` diagram in the diagram library.

## Impact

- Backend: `custom_components/vtherm_dashboard/const.py`, `native_plugins.py`, `config_flow_driver.py`, `vtherm-config-schemas.json`.
- Frontend & scripts: `frontend/src/native/tab-definitions.ts`, `field-diagrams.ts`, `plugins/core_heating_failure.ts` (deleted), `widgets/core_heating_failure.ts` (deleted), `catalogs/core_heating_failure.ts` (deleted), `catalogs/core.ts`, `widgets/ids.ts`, `widgets/runtime.ts`, `scripts/native-texts.ts`, `scripts/widget-texts.ts`.
- Tests: `frontend/test/*` suites referencing `core_heating_failure` or heating-failure field diagrams; `tests/test_schema_drift.py` stays gated on the matching VTherm `v13` schema removal.
- Documentation & changelog: `docs/plugins/native-plugins.md`, `docs/user/dashboard.md`, `docs/user/configuration.md`, `docs/contributing/config-flow-driver.md`, `CHANGELOG.md`.
- Note for third-party plugins: `core_heating_failure.tab.main`, `core_heating_failure.general.main`, and `core_heating_failure.widget.failure` no longer exist (recorded in **For plugin authors** in `CHANGELOG.md`).
