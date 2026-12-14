# Tasks

## 1. Version range, configuration version, and compatibility tests/docs

- [x] 1.1 Update `SUPPORTED_VTHERM_VERSIONS` to `">=13.0,<14.0"` and update its docstring in `custom_components/vtherm_dashboard/const.py`, and update `SUPPORTED_CONFIG_VERSION` to `(2, 6)` and the docstring example in `custom_components/vtherm_dashboard/vtherm_config.py`; format with Black (180 columns) and verify `bash scripts/check-python.sh` passes on the modified Python modules.
- [x] 1.2 Update `tests/conftest.py` (default fake `versatile_thermostat` version `"13.0.0"`), `tests/test_vtherm_config.py` (`VTHERM_VERSION`, default `minor_version=6`, parametrized matrix for `>=13.0,<14.0` with 10.x/11.x/12.x/14.x read-only and 13.x/pre-releases editable, declared constants `(2, 6)` / `>=13.0,<14.0`, live-checkout check), `tests/test_websocket_config.py` (declared `[2, 6]` / `>=13.0,<14.0` and editable/read-only matrices), and `tests/test_config_flow_driver.py` (read-only version parametrized cases `(3, "13.0.0")`, `(2, "12.9.9")`, `(2, "14.0.0")`, `(2, None)`); verify `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat pytest tests/test_vtherm_config.py tests/test_websocket_config.py tests/test_compat.py` passes.
- [x] 1.3 Update the version range and configuration version references in `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `frontend/src/config/api.ts`, and add an `Unreleased` breaking-change entry in `CHANGELOG.md`; verify `npm run check:docs && npm run check:completeness` passes and no page under `docs/` still shows `>=10.6.6,<13.0` or `(2, 5)`.

## 2. External VTherm reference and non-breaking V13 schema delta

- [x] 2.1 Point `versatile_thermostat` in `external-refs.txt` to the `v13` branch (`versatile_thermostat https://github.com/jmcollin78/versatile_thermostat.git v13`); verify `grep '^versatile_thermostat ' external-refs.txt` shows `v13`.
- [x] 2.2 Update `step_temperature` in `STEP_CENTRAL_MAIN_DATA_SCHEMA` and `STEP_CENTRAL_SPEC_MAIN_DATA_SCHEMA` of `custom_components/vtherm_dashboard/vtherm-config-schemas.json` to add `"min": 0.1` and `"max": null` (matching VTherm 12.1+/13.0), and widen `min` / `max` in `FieldSpec` (`frontend/src/native/schemas.ts`) to `number | null` with `?? undefined` in `frontend/src/native/fields.ts`, leaving `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature` intact for the next change `remove-core-auto-start-stop`; verify `npm run typecheck && npm run lint && VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npx vitest run frontend/` passes.

## 3. Cross-cutting verification

- [x] 3.1 Run `npm run typecheck && npm run lint && npm run check:js && npm run check:docs && npm run check:completeness && npm run check:reference && npm run check:python`, `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat npx vitest run --exclude scripts/generate-native-catalogs.test.ts` (plus `scripts/generate-native-catalogs.test.ts` excluding `leaves out the help of a field`), `npm run test:docs`, and `VTHERM_VERSATILE_THERMOSTAT_DIR=../versatile_thermostat pytest --ignore=tests/test_schema_drift.py -k "not test_a_tab_that_the_menu_does_not_offer_is_refused"`, confirming all non-`auto_start_stop` checks pass and recording that the four `auto_start_stop`-coupled checks (`test_schema_drift.py`, `test_a_tab_that_the_menu_does_not_offer_is_refused`, `npm run check:catalogs`, `scripts/generate-native-catalogs.test.ts > leaves out the help of a field`) remain gated on the follow-up change `remove-core-auto-start-stop`.

## Workflow follow-up

- Proceed with `remove-core-auto-start-stop`, `remove-core-heating-failure`, and `remove-follow-underlying-deprecation` on `feat/vtherm-v13-cleanup`.
- Pin `external-refs.txt` from `v13` to the released Versatile Thermostat `13.0.0` tag or commit before releasing.
- Archive the change once all branch work is verified.
