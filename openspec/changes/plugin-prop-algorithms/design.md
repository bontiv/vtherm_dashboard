# Design

## Context

See proposal.md - Why. The facts that shape the approach:

- The native tabs take the forms from `shared/vtherm-config-schemas.json` through `frontend/src/native/schemas.ts`, whose `fieldsOf()` is
  synchronous and used in about twenty places, including `scripts/generate-native-catalogs.ts` at build time.
  `tests/test_schema_drift.py` writes the file from the real forms of Versatile Thermostat and keeps the keys written by hand
  (`device_classes`, `unit`).
- The release archive is the content of `custom_components/vtherm_dashboard/` (`scripts/package-release.sh`). `shared/` is not in it, so
  the backend cannot read the file where it is today.
- `NativeTab` draws a `select` in two ways: `renderSelector` (the `ha-selector` of Home Assistant, through
  `fields.ts::definitionOf(field, optionLabel, extraOptions)`) and the fallback `<select>`. Both append the current value when the form
  does not list it.
- In Versatile Thermostat, the options of `proportional_function` are `["tpi", *list_prop_algorithms()]`, computed by the
  `build_step_*_schema()` functions. The constant `STEP_VALVE_REGULATION`, which the valve regulation tab reads, is computed once at
  import. `VThermAPI.list_prop_algorithms()` returns the sorted names of the registry; it exists since `vtherm_api` 0.10.0 and the
  dashboard requires `>=0.13.1`.

## Goals / Non-Goals

**Goals:**

- One command that gives the forms with the values of the installation, extensible by adding a filter, without a new command.
- The same options as the config flow of Versatile Thermostat for `proportional_function`, in every form that holds it.
- No regression when the backend is older than the frontend, when a filter fails or when the command fails.

**Non-Goals:**

- Describing the forms of Versatile Thermostat again at runtime: the shipped description stays the contract of the native tabs.
- Adding, removing or reordering forms or fields at runtime.
- Labels for plugin algorithms in the core catalogs (no `SmartPI` hard-coded in `core`).
- Changing the conditions that show the TPI tab (`proportional_function === "tpi"`): a thermostat switched to `smartpi` loses the TPI tab,
  as in Versatile Thermostat.

## Decisions

### Filter the shipped description instead of describing the forms of Versatile Thermostat

The backend reads its own copy of the description and passes it through filters.

- Alternative: call `describe_module()` on the module `config_schema` of Versatile Thermostat at runtime. Rejected: it imports an
  internal module of Versatile Thermostat; it would expose forms and fields that the tabs were not written for when another supported
  version is installed; it misses the keys written by hand; and `STEP_VALVE_REGULATION` would still hold `["tpi"]`.
- Alternative: one command per dynamic value (`get_prop_algorithms`). Rejected: each new dynamic value would need a command, a reader
  and a merge in the frontend.

### Move the file into the integration

`shared/vtherm-config-schemas.json` moves to `custom_components/vtherm_dashboard/vtherm-config-schemas.json`. The frontend imports it
from there; `test_schema_drift.py` writes it there. The release archive then holds it without any change of packaging.

- Alternative: copy the file into the integration during the build. Rejected: two copies in the repository can differ, and the backend
  in development would read a copy that the build has not refreshed.

### Filters

A module `custom_components/vtherm_dashboard/schema_filters.py` holds an ordered tuple `FILTERS` of functions
`(hass, schemas) -> schemas`. Each one receives a deep copy and returns the description it changed. `apply_filters(hass, schemas)` runs
them in order; when one raises, it logs the exception with the name of the filter and continues with the description as it was before
that filter. A filter that adds or removes a form or a field is a bug, which a test of the module checks for the shipped filters.

The first filter, `prop_algorithms_filter`, sets `options` of every field whose `key` is `proportional_function`, in every form, to `tpi`
followed by `list_prop_algorithms()`, each once. It reaches the registry through `VThermAPI.get_vtherm_api(hass)`, like
`ws_get_ui_plugins`.

### The command

`vtherm_dashboard/get_config_schemas` → `{"schemas": {...}}`, `require_admin`, `async_response`. The file is read once, in the executor
(Home Assistant refuses file reads in the event loop), and kept in `hass.data[DOMAIN]`; each call deep-copies it and applies the filters,
so a plugin registered after the start is seen. The response is wrapped in an object so that other fields can be added without breaking
the frontend.

### The frontend

- `schemas.ts` keeps the embedded copy as its initial forms and gets `useServerForms(forms)`: for each form and field of the embedded
  copy, it takes the attributes of the matching field of the server (by form name and key), keeps the keys written by hand when the
  server lacks them, and ignores forms and fields that the embedded copy does not know. This protects an old frontend kept in the cache
  of the browser against a newer backend. It notifies its listeners after the change; `fieldsOf()` stays synchronous.
- A reader next to `frontend/src/config/api.ts` calls the command once per `hass.connection` and passes the result to `useServerForms`.
  A failure (including `unknown_command`) leaves the embedded copy and is not cached, so the next opening of the configuration tries
  again.
- `NativeTab` subscribes to the change of the forms and redraws. The options of a select come from a pure function in `fields.ts` that
  appends the current value when missing; it feeds both `definitionOf(..., extraOptions)` and the fallback `<select>`, which replaces
  the two "current value only" branches.

### Label

`optionLabel` already falls back to the raw option when the catalog has no `option.proportional_function.<name>`. Nothing new is needed;
a scenario fixes that behavior.

## Risks / Trade-offs

- [A plugin registers its algorithm after the configuration was opened] → the forms read for this connection miss it until the page is
  reloaded. Plugins register at setup, before an administrator opens the configuration.
- [Old backend with a new frontend] → the command returns `unknown_command`; the tabs keep the embedded copy and behave as today.
- [New backend with an old frontend in cache] → the frontend does not call the command, or ignores what it does not know; it behaves as
  the version it is.
- [The tab draws before the forms arrive] → the first render uses the embedded copy, then the tab is redrawn. The draft is not changed,
  so a default that a filter would change does not overwrite a value already shown.
- [A filter changes a default value] → the default only applies to fields without a value; the shipped filter does not change defaults.
- [Moving the file breaks a path] → every reference found (code, tests, contributor docs) is updated in the same group of tasks, and
  `test_schema_drift.py` and the frontend build check it.

## Migration Plan

No data migration. The command is additive. Rollback is removing the command, the filters and the reader; the file can stay in the
integration. The CHANGELOG entry notes the fix of issue #61.
