# Proposal

## Why

Issue #61 (P0): the **Algorithm** field (`proportional_function`) of the native tabs only offers `tpi`. The algorithms that thermostat
plugins register through `vtherm_api` (for example `smartpi` from `vtherm_smartpi`) are never listed, so a thermostat cannot be switched
to them from the dashboard, although the config flow of Versatile Thermostat offers them. The spec `core-native-plugins` already promises
"the algorithms registered by the thermostat plugins"; the dashboard does not keep that promise.

The cause: the native tabs read the forms from `shared/vtherm-config-schemas.json`, a static description written when the dashboard is
built, where every `proportional_function` holds `["tpi"]`. Versatile Thermostat builds the same options at runtime, from `tpi` plus
`VThermAPI.list_prop_algorithms()`. The dashboard only adds the current value of a thermostat when it is missing, so a thermostat on
`smartpi` keeps it, but a thermostat on `tpi` cannot reach it.

Other values of the forms may depend on the installation in the future. Rather than one command per value, the backend gives the whole
description, adjusted by filters.

## What Changes

- `vtherm-config-schemas.json` moves from `shared/` into `custom_components/vtherm_dashboard/`, so that it ships in the release archive
  with the backend. The frontend imports it from there; its content does not change.
- A new WebSocket command, `vtherm_dashboard/get_config_schemas`, reserved for administrators, returns `{"schemas": ...}`: the shipped
  description, passed through an ordered list of filters. A filter changes values of known fields; it never adds or removes a form or a
  field. A filter that fails is logged and skipped.
- The first filter sets the options of every `proportional_function` field to `tpi` followed by the names that
  `list_prop_algorithms()` returns, without duplicates, as Versatile Thermostat does. It covers every form that holds the field,
  including `STEP_VALVE_REGULATION`.
- The native tabs read the filtered description once per connection and use it in place of the embedded copy, for the fields that the
  embedded copy knows. Until the answer arrives, or when the command fails or does not exist (an older backend), they use the embedded
  copy, as today.
- The options of a select keep the current value when it is still missing (an algorithm whose plugin was removed), each option once.
- An algorithm without a translated label is shown by its registered name.
- The reference of the WebSocket API, the contributor pages that name the file and the user page of the Algorithm field are updated; a
  contributor page explains how to add a filter.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `core-config-management`: the backend gives the dashboard the description of the forms, filtered with the values of the installation.
- `core-native-plugins`: the native tabs use the filtered description, with the embedded copy as a fallback, so the proportional function
  offers the registered algorithms in every tab that shows it.

## Impact

- Data: `shared/vtherm-config-schemas.json` → `custom_components/vtherm_dashboard/vtherm-config-schemas.json`; paths in
  `frontend/src/native/schemas.ts`, `tests/test_schema_drift.py`, `tests/conftest.py`, `custom_components/vtherm_dashboard/schema_description.py`
  and `docs/contributing/` (architecture, config-flow-driver, development-environment) and `docs/plugins/native-plugins.md`.
- Backend: a new module of filters, `custom_components/vtherm_dashboard/websocket_api.py` (new command), their tests, and the count of
  commands in `tests/test_websocket_docs.py`.
- Frontend: `frontend/src/native/schemas.ts` (forms replaceable at runtime), a cached reader of the command, `frontend/src/native/native-tab.ts`
  (redraw when the forms arrive, current value kept), `frontend/test/native-tabs.test.ts`.
- Docs: `docs/reference/websocket-api.md`, `docs/user/configuration.md`, `CHANGELOG.md`.
- No change to the SDK or to `vtherm_api`: `list_prop_algorithms()` exists in the version the dashboard requires (`>=0.13.1`).
