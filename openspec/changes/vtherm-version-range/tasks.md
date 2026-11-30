# Tasks

## 1. Version range

- [x] 1.1 Check the configuration version written by Versatile Thermostat 10.6.6 against the embedded schema; verify by noting the result in the pull request.
- [x] 1.2 Replace `SUPPORTED_VTHERM_MAJOR` in `custom_components/vtherm_dashboard/const.py` by `SUPPORTED_VTHERM_VERSIONS = ">=10.6.6,<12.0"`; verify with `pytest tests/test_vtherm_config.py`.
- [x] 1.3 Make the installed-version reader return the numeric release and ignore suffixes, and make `read_only_reason` test it against the range; verify with unit tests for `11.0.0.beta1`, `11.0.0b1`, `11.2.3-rc1`, `v11.0.0`, `10.6.5` (locked), `10.6.6`, `12.0.0` (locked), `abc` and `None` (locked).

## 2. API and documents

- [x] 2.1 Publish `supported_vtherm_versions` and remove `supported_vtherm_major` in `websocket_api.py`; verify with `pytest tests/test_websocket_config.py`.
- [x] 2.2 Update `docs/reference/websocket-api.md`, `docs/contributing/config-flow-driver.md` and `CHANGELOG.md`; verify by reading the three files for the new range and the new field.
- [x] 2.3 Remove the field from the frontend type in `frontend/src/config/api.ts` and from the test fixtures that mention `supported_vtherm_major`; verify with `npm test` in `frontend`.

## 3. Check

- [x] 3.1 Run `openspec validate vtherm-version-range --strict` and the full Python and frontend test suites; verify they pass.
