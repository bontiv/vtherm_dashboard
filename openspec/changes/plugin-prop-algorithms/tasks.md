# Tasks

## 1. Move the description of the forms

- [x] 1.1 Move `shared/vtherm-config-schemas.json` to `custom_components/vtherm_dashboard/vtherm-config-schemas.json` with `git mv`, without changing its content; update the import of `frontend/src/native/schemas.ts`, `DESCRIPTION` in `tests/test_schema_drift.py`, the help of `--update-schemas` in `tests/conftest.py` and the docstrings of `custom_components/vtherm_dashboard/schema_description.py`; verify `pytest tests/test_schema_drift.py` (in the devcontainer) and `npm run check` pass
- [x] 1.2 Update the path in `docs/contributing/architecture.md`, `docs/contributing/config-flow-driver.md`, `docs/contributing/development-environment.md` and `docs/plugins/native-plugins.md`, in English; verify that `grep -r "shared/vtherm-config-schemas" docs frontend/src tests custom_components scripts` finds nothing and that `npm run check:docs` passes
- [x] 1.3 Run `bash scripts/package-release.sh` after `npm run build` and verify that `unzip -l dist/vtherm_dashboard.zip` lists `vtherm-config-schemas.json` at the root of the archive

## 2. Backend: filters and command

- [x] 2.1 Create `custom_components/vtherm_dashboard/schema_filters.py` with `FILTERS`, `apply_filters(hass, schemas)` (deep copy, filters in order, an exception logged with the name of the filter and skipped) and `prop_algorithms_filter` (options of every `proportional_function` set to `tpi` then `list_prop_algorithms()`, each once); English docstrings, Black at 180 columns and pylint clean
- [x] 2.2 Add pytest cases for the filters: no registered algorithm gives a description equal to the shipped one; a fake factory `smartpi` gives `["tpi", "smartpi"]` in `build_step_thermostat_switch_schema`, `build_step_thermostat_valve_schema`, `build_step_valve_regulation_schema` and `STEP_VALVE_REGULATION`; a factory named `tpi` gives no duplicate; a failing filter is logged and the next one still applies; for every shipped filter, the forms, the keys and their order are those of the shipped description; run them in the devcontainer and verify they pass
- [x] 2.3 In `custom_components/vtherm_dashboard/websocket_api.py`, add `WS_GET_CONFIG_SCHEMAS = f"{DOMAIN}/get_config_schemas"` and a `require_admin` `async_response` command that reads the file once in the executor, keeps it in `hass.data[DOMAIN]`, and answers `{"schemas": apply_filters(hass, description)}`; register it in `async_register_commands`; Black and pylint clean
- [x] 2.4 Add pytest cases in `tests/test_websocket_config.py`: an admin gets `schemas` with `["tpi", "smartpi"]` when `smartpi` is registered; a factory registered after a first call appears in the second call; a non-admin user gets `unauthorized`; verify they pass
- [x] 2.5 Raise the expected count of `tests/test_websocket_docs.py::test_every_command_is_documented` to 11; document `vtherm_dashboard/get_config_schemas` (request, response `schemas`, admin only, structure of the shipped description, values adjusted by filters, failing filter skipped) in the section "Configuration of Versatile Thermostat" of `docs/reference/websocket-api.md`; explain in `docs/contributing/config-flow-driver.md` how to add a filter (signature, change values only, test of the structure); verify `tests/test_websocket_docs.py` and `npm run check:docs` pass

## 3. Frontend: forms from the backend

- [x] 3.1 In `frontend/src/native/schemas.ts`, add `useServerForms(forms)` and a subscription to the change of the forms: attributes taken from the server for the forms and fields of the embedded copy only, keys written by hand kept, unknown forms and fields ignored, `fieldsOf()` still synchronous; add Vitest cases in TypeScript for the merge, the unknown entries and the notification; verify they pass
- [x] 3.2 Add a reader in TypeScript next to `frontend/src/config/api.ts` that calls `vtherm_dashboard/get_config_schemas` once per connection and passes `schemas` to `useServerForms`; a failure (including `unknown_command`) keeps the embedded copy and is not cached; cover the cache and the failure with Vitest cases and verify they pass
- [x] 3.3 Add a pure function in `frontend/src/native/fields.ts` that returns the options of a select with the current value appended when missing (each once, empty values dropped), with Vitest cases; in `frontend/src/native/native-tab.ts`, start the reader, redraw on the change of the forms, and feed that function to both `renderSelector` (through `definitionOf(..., extraOptions)`) and the fallback `<select>`; verify `npm run check` passes
- [x] 3.4 In `frontend/test/native-tabs.test.ts`, with a mocked `callWS` answering the shipped description with `["tpi", "smartpi"]` for `proportional_function`: a `tpi` thermostat over a switch offers `["tpi", "smartpi"]` and choosing `smartpi` writes it to the draft; a thermostat over a valve and the valve regulation tab offer the same; a creation offers it with `tpi` selected; a `smartpi` thermostat shows `smartpi` once; the tab redrawn after the answer keeps its draft; with a failing command, a `smartpi` thermostat still offers `["tpi", "smartpi"]` and shows no error; the option of `smartpi` reads `smartpi`; keep the existing "keeps an algorithm that a thermostat plugin added" case; verify the file passes
- [x] 3.5 Update the description of the Algorithm field in `docs/user/configuration.md` (the list offers TPI and the algorithms of the installed thermostat plugins, such as SmartPI) and add an English entry under `## [Unreleased]` of `CHANGELOG.md` that fixes issue #61; run `npm run docs:sync` if the page is mirrored and verify `npm run check:docs` and `frontend/test/docs.test.ts` pass

## 4. Integration checks

- [x] 4.1 Run `npm run check`, `npm test` and `pytest` in the devcontainer, and verify they pass
- [x] 4.2 On the development Home Assistant with `vtherm_smartpi` installed: open a `tpi` thermostat over a switch, verify that the Algorithm field offers TPI and `smartpi`, switch it to `smartpi`, save, and verify that the configuration entry holds `smartpi` and that the TPI tab disappears; then create a thermostat over a switch and verify the same options

## Workflow follow-up

- Open a pull request that closes issue #61.
- Archive the change after review, then verify the archived `core-native-plugins` and `core-config-management` specs.
