# Proposal

## Why

Versatile Thermostat 13.0.0 (currently in development on the `v13` branch) bumps its configuration version from `2.5` to `2.6` and removes core features replaced by plugins, starting with core auto-start/stop. The dashboard currently restricts editing to `>=10.6.6,<13.0` and declares embedded schema version `(2, 5)`, leaving every VTherm 13 installation read-only and pinning the test checkout to VTherm 11.0.0. Shifting the compatibility window to the 13.x line now prepares the `feat/vtherm-v13-cleanup` branch for the follow-up changes that remove each obsolete core feature plugin one by one.

## What Changes

- **BREAKING**: Raise the supported Versatile Thermostat package version range in `custom_components/vtherm_dashboard/const.py` from `>=10.6.6,<13.0` to `>=13.0,<14.0`. Installations running Versatile Thermostat 10.x, 11.x, or 12.x become read-only (they remain supported by `vtherm_dashboard` 0.4.x); installations running 13.x (including pre-releases such as `13.0.0-beta1` or `13.0.0.beta1`) become editable, while 14.x and later remain read-only.
- Update `SUPPORTED_CONFIG_VERSION` in `custom_components/vtherm_dashboard/vtherm_config.py` from `(2, 5)` to `(2, 6)` to match Versatile Thermostat 13.0.0 (`CONFIG_VERSION = 2`, `CONFIG_MINOR_VERSION = 6`).
- Point the `versatile_thermostat` reference in `external-refs.txt` to the `v13` branch while VTherm 13.0.0 is under development (to be pinned to the `13.0.0` release tag or commit before release).
- Apply the non-breaking VTherm 12.1+/13.0 schema update to `custom_components/vtherm_dashboard/vtherm-config-schemas.json`: add `"min": 0.1` on `step_temperature` in `STEP_CENTRAL_MAIN_DATA_SCHEMA` and `STEP_CENTRAL_SPEC_MAIN_DATA_SCHEMA`. Removal of `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature` from the embedded schema is deferred to the next change (`remove-core-auto-start-stop`) so the frontend stays typecheckable and testable between the two changes.
- Update the Python compatibility, WebSocket, and driver tests (`tests/conftest.py`, `tests/test_vtherm_config.py`, `tests/test_websocket_config.py`, `tests/test_config_flow_driver.py`) for the `>=13.0,<14.0` range and `(2, 6)` configuration version.
- Update the documentation and changelog (`docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `frontend/src/config/api.ts`, `CHANGELOG.md`) to reflect the `>=13.0,<14.0` range and `(2, 6)` configuration version.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: the verified Versatile Thermostat package range shifts from `>=10.6.6,<13.0` to `>=13.0,<14.0` (making VTherm < 13.0 read-only and VTherm 13.x editable), and the declared embedded schema configuration version updates to `2.6`.

## Impact

- `custom_components/vtherm_dashboard/const.py`: `SUPPORTED_VTHERM_VERSIONS` becomes `">=13.0,<14.0"` with updated docstring. `MIN_VTHERM_API_VERSION` remains `"0.13.1"` (the dashboard uses no API added after `0.13.1`, and `manifest.json` stays aligned).
- `custom_components/vtherm_dashboard/vtherm_config.py`: `SUPPORTED_CONFIG_VERSION` becomes `(2, 6)`; `read_only_reason` and `parse_vtherm_version` logic remain unchanged.
- `custom_components/vtherm_dashboard/vtherm-config-schemas.json`: adds `"min": 0.1` to `step_temperature` in the two central main schemas.
- `external-refs.txt`: `versatile_thermostat` reference changes from `b0479dea895ef98d949cb753e8f0df851e16dfdb` (11.0.0) to `v13`.
- `tests/conftest.py`, `tests/test_vtherm_config.py`, `tests/test_websocket_config.py`, `tests/test_config_flow_driver.py`: default mock version, parametrized version matrices, and declared constant assertions move to the 13.x line and `(2, 6)`.
- `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `frontend/src/config/api.ts`, `CHANGELOG.md`: examples and version statements updated.
- Staging note on `feat/vtherm-v13-cleanup`: until the follow-up change `remove-core-auto-start-stop` removes `core_auto_start_stop` and prunes `STEP_AUTO_START_STOP` / `use_auto_start_stop_feature`, the four checks directly coupled to core auto-start/stop against VTherm `v13` (`test_schema_drift.py::test_the_forms_are_those_that_the_native_tabs_were_written_for`, `test_config_flow_driver.py::test_a_tab_that_the_menu_does_not_offer_is_refused`, `npm run check:catalogs`, and `scripts/generate-native-catalogs.test.ts > leaves out the help of a field`) are expected to wait for that change before turning green.
- No change to the SDK (`@vtherm/dashboard-sdk`), the WebSocket payload shape, or `shared/version-constraints.json`.
