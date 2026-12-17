# Proposal

## Why

Versatile Thermostat 13.0.0 removes the core auto-start/stop feature (`STEP_AUTO_START_STOP`, `use_auto_start_stop_feature`, the `auto_start_stop` config-flow step, and its translations), delegating it entirely to the `vtherm_auto_start_stop` plugin which already ships its own configuration tab and overview widget. Keeping `core_auto_start_stop` in the dashboard breaks schema drift validation, native catalog generation, and config-flow tests against VTherm 13, and duplicates the plugin UI.

## What Changes

- **BREAKING**: Remove the native UI plugin `core_auto_start_stop` (`core_auto_start_stop.tab.main` and `core_auto_start_stop.widget.auto_start_stop`) from the dashboard:
  - Remove `"core_auto_start_stop"` from `NATIVE_PLUGIN_IDS` (`custom_components/vtherm_dashboard/const.py`) and `NATIVE_PLUGIN_ORDER` (`custom_components/vtherm_dashboard/native_plugins.py`).
  - Remove `"auto_start_stop"` from `TAB_ORDER` (`custom_components/vtherm_dashboard/config_flow_driver.py`) and `FLOW_TABS` (`frontend/src/native/tab-definitions.ts`), remove the `core_auto_start_stop` entry from `TAB_DEFINITIONS`, and remove `REPLACING_ADDONS.autoStartStop`.
  - Delete `frontend/src/native/plugins/core_auto_start_stop.ts`, `frontend/src/native/widgets/core_auto_start_stop.ts`, and `frontend/src/native/catalogs/core_auto_start_stop.ts`.
  - Remove `FEATURE_WIDGET_IDS.autoStartStop` (`frontend/src/native/widgets/ids.ts`), `featureAttributes.autoStartStop` (`frontend/src/native/widgets/runtime.ts`), and re-anchor `core_lock.widget.lock` (`frontend/src/native/widgets/core_lock.ts`) to place after `FEATURE_WIDGET_IDS.overpowering`.
  - Remove `AUTO_START_STOP_WIDGET_TEXTS` and the `core_auto_start_stop`, `use_auto_start_stop_feature`, and `auto_start_stop_level` translation entries from `scripts/widget-texts.ts` and `scripts/native-texts.ts`, then regenerate `frontend/src/native/catalogs/core.ts` (`npm run catalogs:generate`).
- Keep the HVAC reason icons and texts (`hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, `hvac_dry_auto_start_stop`) in `core` (`frontend/src/native/widgets/core.ts`, `scripts/widget-texts.ts`, `frontend/src/native/catalogs/core.ts`), because Versatile Thermostat 13 preserves that runtime contract for the external `vtherm_auto_start_stop` plugin.
- Refresh `custom_components/vtherm_dashboard/vtherm-config-schemas.json` against Versatile Thermostat `v13` (`pytest tests/test_schema_drift.py --update-schemas`), removing `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature`.
- Update Python and frontend tests (`tests/test_config_flow_driver.py`, `frontend/test/support/native-host.ts`, `frontend/test/native-plugins.test.ts`, `frontend/test/native-tabs.test.ts`, `frontend/test/native-widgets.test.ts`, `frontend/test/feature-widgets.test.ts`, `frontend/test/narrow-styles.test.ts`, `frontend/test/panel-config.test.ts`) and regenerate the native-plugins documentation table (`docs/plugins/native-plugins.md`) along with user/reference docs (`docs/user/dashboard.md`, `docs/user/configuration.md`, `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `CHANGELOG.md`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: removing core auto-start/stop drops the disabled-feature reset rule for its level in the configuration management requirements.
- `core-native-plugins`: removing `core_auto_start_stop` updates the list of native plugins, the tab menu order, the feature switches, the feature widget list, and the deprecation notices/links.
- `overview-widgets`: removing `core_auto_start_stop.widget.auto_start_stop` removes its widget requirement and updates the feature widgets order and count.

## Impact

- Backend: `custom_components/vtherm_dashboard/const.py`, `native_plugins.py`, `config_flow_driver.py`, `vtherm-config-schemas.json`.
- Frontend & scripts: `frontend/src/native/tab-definitions.ts`, `plugins/core_auto_start_stop.ts` (deleted), `widgets/core_auto_start_stop.ts` (deleted), `catalogs/core_auto_start_stop.ts` (deleted), `catalogs/core.ts`, `widgets/core_lock.ts`, `widgets/ids.ts`, `widgets/runtime.ts`, `scripts/native-texts.ts`, `scripts/widget-texts.ts`.
- Tests: `tests/test_config_flow_driver.py`, `tests/test_schema_drift.py`, `scripts/generate-native-catalogs.test.ts`, and `frontend/test/*` suites referencing `core_auto_start_stop`.
- Documentation & changelog: `docs/plugins/native-plugins.md`, `docs/user/dashboard.md`, `docs/user/configuration.md`, `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `CHANGELOG.md`.
- Note for third-party plugins: `core_auto_start_stop.tab.main` and `core_auto_start_stop.widget.auto_start_stop` no longer exist (recorded in **For plugin authors** in `CHANGELOG.md`).
- Resolves the four `auto_start_stop`-coupled checks deferred by `vtherm-13-compat`.
