# Design

## Context

See `proposal.md` - Why. Two guards in `custom_components/vtherm_dashboard/vtherm_config.py` decide whether a Versatile Thermostat configuration entry is editable (`read_only_reason`):
1. The entry's configuration major version against `SUPPORTED_CONFIG_MAJOR` (`SUPPORTED_CONFIG_VERSION[0]`).
2. The installed Versatile Thermostat package version (extracted as its leading numeric release by `parse_vtherm_version`) against `_SUPPORTED_VTHERM_CONSTRAINT`, parsed once at import from `SUPPORTED_VTHERM_VERSIONS` (`const.py`).

Versatile Thermostat 13.0.0 (`v13` branch, currently at `27ca56f`) introduces:
- `CONFIG_VERSION = 2`, `CONFIG_MINOR_VERSION = 6` (up from `(2, 5)`).
- `step_temperature` validated with `vol.All(vol.Coerce(float), vol.Range(min=0.1))` in `STEP_CENTRAL_MAIN_DATA_SCHEMA` and `STEP_CENTRAL_SPEC_MAIN_DATA_SCHEMA` (added in 12.1.0, present in 13.0.0).
- Removal of core auto-start/stop (`STEP_AUTO_START_STOP`, `use_auto_start_stop_feature`, step `auto_start_stop`, and its translations), replaced by `vtherm_auto_start_stop`.

## Goals / Non-Goals

**Goals**

- Shift the supported Versatile Thermostat window to the 13.x line (`>=13.0,<14.0`) and declare embedded schema version `(2, 6)`.
- Point `external-refs.txt` to the `v13` branch while Versatile Thermostat 13.0.0 is in development.
- Apply the non-breaking schema change (`min: 0.1`, `max: null` on `step_temperature`) while keeping frontend compilation and unit tests green before the follow-up feature-removal changes run.
- Keep the WebSocket contract shape, reason codes, and `vtherm_api` minimum version unchanged.

**Non-Goals**

- Removing `core_auto_start_stop`, `core_heating_failure`, or the `Follow underlying temp change` deprecation notice: each is handled in its own follow-up change on `feat/vtherm-v13-cleanup`.
- Changing `MIN_VTHERM_API_VERSION` or `manifest.json`: VTherm 13.0.0 requires `vtherm_api>=0.14.1`, while the dashboard itself only uses `vtherm_api>=0.13.1` APIs; leaving `MIN_VTHERM_API_VERSION = "0.13.1"` avoids unnecessary restart prompts.
- Changing `shared/version-constraints.json` or `@vtherm/dashboard-sdk`.

## Decisions

### Shift both floor and ceiling to `>=13.0,<14.0`

`SUPPORTED_VTHERM_VERSIONS` becomes `">=13.0,<14.0"` instead of widening `>=10.6.6,<14.0`.
- **Rationale**: Versatile Thermostat 13 removes core features (`auto_start_stop`, and further removals planned on `v13`). Once the follow-up changes delete those native plugins from the dashboard, editing VTherm 10–12 installations from the new dashboard would drop support for features those older cores still expose. Users on VTherm 10.6.6–12.x remain served by `vtherm_dashboard` 0.4.x.
- **Alternative considered**: Keeping `>=10.6.6,<14.0` and gating tabs by VTherm version. Rejected because `tests/test_schema_drift.py` and CI test against a single pinned Versatile Thermostat checkout, and dual-version tab logic would add complexity without benefit when 0.4.x already supports 10–12.
- **Evaluated behavior** (through `parse_vtherm_version` + `satisfies`):
  ```
  10.6.6        -> False      (below floor)
  11.0.0        -> False      (below floor)
  12.9.9        -> False      (below floor)
  13.0.0-beta1  -> True       (normalized to 13.0.0)
  13.0.0        -> True
  13.9.9        -> True
  14.0.0-beta1  -> False      (normalized to 14.0.0, excluded major)
  14.0.0        -> False
  ```

### Reference the `v13` branch in `external-refs.txt` during development

`external-refs.txt` sets `versatile_thermostat` to `v13` instead of a release tag because `13.0.0` is not tagged yet and `v13` is under active development (further core cleanups are planned on that branch).
- `scripts/fetch-external.sh` uses `git fetch --depth 1 origin "$ref"`, which supports branch names, tags, and commit SHAs alike.
- Before merging `feat/vtherm-v13-cleanup` to `master` or releasing, `external-refs.txt` will be pinned to the final `13.0.0` release tag or commit so historical CI runs remain reproducible.

### Stage the embedded schema update across this change and `remove-core-auto-start-stop`

`describe_validator` (`schema_description.py`) serializes `vol.All(vol.Coerce(float), vol.Range(min=0.1))` as `{"kind": "number", "min": 0.1, "max": null}`.
- Adding `"min": 0.1, "max": null` to `step_temperature` in `STEP_CENTRAL_MAIN_DATA_SCHEMA` and `STEP_CENTRAL_SPEC_MAIN_DATA_SCHEMA` now aligns that field with VTherm 12.1+/13.0 without breaking any TypeScript type or frontend test (`fields.ts` already resolves `field.max ?? limits?.max` so `null` is omitted cleanly, and `FieldSpec` can document `min?: number | null; max?: number | null`).
- Removing `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature` from `vtherm-config-schemas.json` is intentionally deferred to `remove-core-auto-start-stop`. Deleting `STEP_AUTO_START_STOP` here would immediately break `tsc` because `SchemaName = keyof typeof description` is referenced by `TAB_DEFINITIONS` in `frontend/src/native/tab-definitions.ts`.
- Consequence: after applying `vtherm-13-compat`, all TypeScript checks, all frontend Vitest tests, Python unit tests, and `test_vtherm_config.py` (including the live VTherm `v13` constant/version check) pass; only the four checks directly tied to `auto_start_stop` against live VTherm `v13` (`test_schema_drift.py::test_the_forms_are_those_that_the_native_tabs_were_written_for`, `test_config_flow_driver.py::test_a_tab_that_the_menu_does_not_offer_is_refused`, `npm run check:catalogs`, and `scripts/generate-native-catalogs.test.ts > leaves out the help of a field`) remain red until `remove-core-auto-start-stop` completes.

## Risks / Trade-offs

- **Floating `v13` branch in `external-refs.txt`** -> Acceptable on `feat/vtherm-v13-cleanup` while VTherm 13 is being developed in parallel; mitigate by pinning to the `13.0.0` tag or commit before release.
- **VTherm 10–12 users updating the dashboard prematurely** -> Their configurations become read-only with an explicit message (no data loss, no silent corruption); mitigated by a clear breaking-change note in `CHANGELOG.md` pointing them to VTherm 13.0.0+.
- **Intermediate red checks between Change 1 and Change 2** -> Expected and scoped to `auto_start_stop` only; mitigated by landing `remove-core-auto-start-stop` next on the same branch before opening the PR to `master`.

## Migration Plan

No config entry migration is required in `vtherm_dashboard`. Upgrading both Versatile Thermostat to 13.x and the dashboard makes VTherm 13 configurations editable immediately. Rollback is reverting to the previous constant, schema, and `external-refs.txt` values with no data impact.
