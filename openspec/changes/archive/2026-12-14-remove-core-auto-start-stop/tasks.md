# Tasks

## 1. Backend plugin registry, config-flow driver, and embedded schemas

- [x] 1.1 Remove `"core_auto_start_stop"` from `NATIVE_PLUGIN_IDS` (`custom_components/vtherm_dashboard/const.py`) and `NATIVE_PLUGIN_ORDER` (`custom_components/vtherm_dashboard/native_plugins.py`), and remove `"auto_start_stop"` from `TAB_ORDER` (`custom_components/vtherm_dashboard/config_flow_driver.py`); verify `bash scripts/check-python.sh` passes on those modules.
- [x] 1.2 Refresh `custom_components/vtherm_dashboard/vtherm-config-schemas.json` against Versatile Thermostat `v13` with `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat pytest tests/test_schema_drift.py --update-schemas` so `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature` are removed, and update `tests/test_config_flow_driver.py::test_a_tab_that_the_menu_does_not_offer_is_refused` to exercise an existing unavailable tab (`window` when `use_window_feature` is off); verify `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat pytest tests/test_schema_drift.py tests/test_config_flow_driver.py tests/test_native_plugins.py` passes.

## 2. Frontend plugin, tab, widget, and translation catalogs

- [x] 2.1 Remove `"auto_start_stop"` from `FLOW_TABS`, `REPLACING_ADDONS.autoStartStop`, and the `core_auto_start_stop` entry from `TAB_DEFINITIONS` in `frontend/src/native/tab-definitions.ts`, and delete `frontend/src/native/plugins/core_auto_start_stop.ts`.
- [x] 2.2 Delete `frontend/src/native/widgets/core_auto_start_stop.ts`, remove `FEATURE_WIDGET_IDS.autoStartStop` (`frontend/src/native/widgets/ids.ts`) and `featureAttributes.autoStartStop` (`frontend/src/native/widgets/runtime.ts`), and update `frontend/src/native/widgets/core_lock.ts` to place after `FEATURE_WIDGET_IDS.overpowering`, while keeping `hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, and `hvac_dry_auto_start_stop` in `frontend/src/native/widgets/core.ts`; verify `npm run typecheck` passes.
- [x] 2.3 Remove `AUTO_START_STOP_WIDGET_TEXTS` from `scripts/widget-texts.ts` (keeping the three `widget.reason.hvac_*_auto_start_stop` entries in `CORE_WIDGET_TEXTS`), remove `core_auto_start_stop`, `use_auto_start_stop_feature`, and `auto_start_stop_level` from `scripts/native-texts.ts`, delete `frontend/src/native/catalogs/core_auto_start_stop.ts`, and regenerate catalogs with `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npm run catalogs:generate`; verify `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npm run check:catalogs` passes.
- [x] 2.4 Update frontend tests (`frontend/test/support/native-host.ts`, `frontend/test/native-plugins.test.ts`, `frontend/test/native-tabs.test.ts`, `frontend/test/native-widgets.test.ts`, `frontend/test/feature-widgets.test.ts`, `frontend/test/narrow-styles.test.ts`, `frontend/test/panel-config.test.ts`) to remove `core_auto_start_stop` expectations and use `core_heating_failure` for deprecated-feature switch checks; verify `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npm test` passes in full.

## 3. Documentation, changelog, and full validation

- [x] 3.1 Regenerate the native contributions table in `docs/plugins/native-plugins.md` with `UPDATE_NATIVE_DOCS=1 npx vitest run frontend/test/native-docs.test.ts` and remove `core_auto_start_stop` / `auto start and stop` native feature prose from `docs/plugins/native-plugins.md`, `docs/user/dashboard.md`, `docs/user/configuration.md`, `docs/contributing/config-flow-driver.md`, and `docs/reference/websocket-api.md`; verify `npm run check:docs && npm run check:completeness && npm run test:docs` passes.
- [x] 3.2 Record the breaking removal of `core_auto_start_stop` (tab and widget, plus **For plugin authors** note and keeping HVAC reason support for `vtherm_auto_start_stop`) in `CHANGELOG.md` under `[Unreleased]`, then run full `npm run check`, `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npm test`, `npm run build`, and `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat pytest` confirming 0 failures across all checks and tests.

## Workflow follow-up

- Proceed with `remove-core-heating-failure` and `remove-follow-underlying-deprecation` on `feat/vtherm-v13-cleanup`.
- Archive the change once all branch work is verified.
