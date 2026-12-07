# Tasks

## 1. Ceiling and API floor in the component constants

- [x] 1.1 Set `SUPPORTED_VTHERM_VERSIONS` to `">=10.6.6,<13.0"` in `custom_components/vtherm_dashboard/const.py` and update its docstring to name the 12.x line as the verified one; verify `python -c "from custom_components.vtherm_dashboard.const import SUPPORTED_VTHERM_VERSIONS as v; print(v)"` prints `>=10.6.6,<13.0`
- [x] 1.2 Set `MIN_VTHERM_API_VERSION` to `"0.13.1"` in the same file, keeping its docstring statement that it must match the `vtherm_api` requirement of `manifest.json`; verify the constant and the manifest requirement are equal

## 2. Tests of the rule

- [x] 2.1 Update the parametrised rule table in `tests/test_vtherm_config.py`: the `12.0.0` rows become editable, add editable rows for `12.0.0-beta2` and `12.9.9`, and add read-only rows for `13.0.0`, `13.0.0-beta1` and `14.0.0`; verify `.venv/bin/python -m pytest tests/test_vtherm_config.py -q` passes
- [x] 2.2 Update the declared-constant assertion in the same file to `">=10.6.6,<13.0"`, and in `tests/test_websocket_config.py` move `12.0.0` and `12.0.0.beta1` from the read-only cases to the editable ones while keeping a `13.0.0` read-only case; verify `.venv/bin/python -m pytest tests/test_websocket_config.py -q` passes
- [x] 2.3 Add a test that reads `manifest.json`, extracts the `vtherm_api` requirement and compares it with `MIN_VTHERM_API_VERSION`, failing with both values in the message; verify it passes now and fails when either value is temporarily changed

## 3. Documentation

- [x] 3.1 Update the ceiling value and the maintenance procedure in `docs/contributing/config-flow-driver.md`, and the `supported_vtherm_versions` example in `docs/reference/websocket-api.md`; verify no page under `docs/` still shows `>=10.6.6,<12.0`
- [x] 3.2 Add an entry under `## [Unreleased]` in `CHANGELOG.md` stating that the supported VTherm line now includes 12.x and that `MIN_VTHERM_API_VERSION` matches the manifest; verify the entry sits in the unreleased section

## 4. Integration check

- [x] 4.1 Run `.venv/bin/python -m pytest tests/test_vtherm_config.py tests/test_websocket_config.py tests/test_version_constraints.py tests/test_compat.py tests/test_schema_drift.py -q` and verify the whole selection passes
- [x] 4.2 Run `.venv/bin/python -m black --check custom_components tests` and `.venv/bin/python -m pylint custom_components/vtherm_dashboard` and verify neither reports a new finding
- [x] 4.3 Verify the published surface is unchanged by checking that the websocket test asserting `supported_vtherm_versions` now expects the string `>=10.6.6,<13.0` and still receives a string

## Workflow follow-up

- Run `openspec validate vtherm-version-ceiling --strict` before archiving.
- Delete the superseded `openspec/changes/vtherm-version-floor` directory, whose decision this change replaces.
- Archive the change once the tests and documentation are green.
