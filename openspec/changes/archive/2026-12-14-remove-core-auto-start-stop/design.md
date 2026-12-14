# Design

## Context

See `proposal.md` - Why. In `vtherm-13-compat`, the dashboard shifted its target compatibility range to Versatile Thermostat `>=13.0,<14.0` and pointed `external-refs.txt` to `v13`. Versatile Thermostat 13.0.0 deleted the core auto-start/stop config-flow step (`auto_start_stop`), `STEP_AUTO_START_STOP`, `use_auto_start_stop_feature`, and their translations, while preserving the runtime climate reason codes (`hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, `hvac_dry_auto_start_stop`) and `auto_start_stop_manager` attribute contract for the external `vtherm_auto_start_stop` plugin.

Today `vtherm_dashboard` still registers `core_auto_start_stop` across backend (`const.py`, `native_plugins.py`, `config_flow_driver.py`, `vtherm-config-schemas.json`), frontend (`tab-definitions.ts`, `plugins/core_auto_start_stop.ts`, `widgets/core_auto_start_stop.ts`, `catalogs/core_auto_start_stop.ts`, `widgets/core_lock.ts`, `widgets/ids.ts`, `widgets/runtime.ts`), and catalog generation scripts (`scripts/native-texts.ts`, `scripts/widget-texts.ts`).

## Goals / Non-Goals

**Goals**

- Remove the `core_auto_start_stop` native plugin, its config tab, its overview widget, and its config-flow driver step cleanly.
- Refresh `vtherm-config-schemas.json` and native catalogs against Versatile Thermostat `v13`, resolving the four checks deferred by `vtherm-13-compat`.
- Re-anchor downstream widget placement (`core_lock.widget.lock`) so the overview feature widget chain remains unbroken.
- Keep `core` mode/alert translations and icons for `hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, and `hvac_dry_auto_start_stop`.

**Non-Goals**

- Removing `core_heating_failure` or the `Follow underlying temp change` deprecation notice (planned in dedicated follow-up changes).
- Removing the `vtherm_auto_start_stop` integration from the add-ons catalog or changing how `vtherm_auto_start_stop` places its own UI contributions (`placement: { after: "core_auto_start_stop.widget.auto_start_stop" }, on_missing: "last"` already falls back cleanly).

## Decisions

### Delete `core_auto_start_stop` completely rather than hiding it

The plugin `core_auto_start_stop`, its entry in `NATIVE_PLUGIN_IDS` / `NATIVE_PLUGIN_ORDER`, `TAB_ORDER`, `TAB_DEFINITIONS`, and its widget/catalog modules are deleted outright rather than kept behind a version flag.
- **Rationale**: `vtherm-13-compat` already raised the dashboard's supported floor to `>=13.0,<14.0`, where VTherm's core config flow no longer has `auto_start_stop`. Meanwhile `vtherm_auto_start_stop` provides its own tab (`vtherm_auto_start_stop.tab.main`) and widget (`vtherm_auto_start_stop.widget.auto_start_stop`) using `on_missing: "last"`, so no native anchor is required.
- **Alternative considered**: Keeping `core_auto_start_stop` as an empty/stub plugin to preserve the placement anchor for third-party plugins. Rejected because native plugin IDs reflect VTherm's sections, dead plugins confuse plugin status/docs tables, and the SDK placement contract already provides `on_missing` fallback.

### Re-anchor `core_lock.widget.lock` after `core_power.widget.overpowering`

In `frontend/src/native/widgets/core_lock.ts`, `placement` changes from `{ after: FEATURE_WIDGET_IDS.autoStartStop }` to `{ after: FEATURE_WIDGET_IDS.overpowering }`.
- **Rationale**: Removing `FEATURE_WIDGET_IDS.autoStartStop` breaks `core_lock`'s placement target unless updated. Placing `core_lock` after `core_power.widget.overpowering` keeps the exact declarative order: window -> motion -> overpowering -> lock -> failure.

### Preserve HVAC auto-start/stop reasons in `core`, remove widget attribute reader

- `REASON_ICONS` (`frontend/src/native/widgets/core.ts`) and `CORE_WIDGET_TEXTS` (`scripts/widget-texts.ts` -> `frontend/src/native/catalogs/core.ts`) retain `hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, and `hvac_dry_auto_start_stop` because `vtherm_auto_start_stop` still causes VTherm 13 thermostats to report those reasons in `ModeWidget` and `AlertsWidget`.
- `featureAttributes.autoStartStop` in `frontend/src/native/widgets/runtime.ts` is removed because its only consumer was `AutoStartStopWidget` (the external `vtherm_auto_start_stop` plugin reads attributes directly via `@vtherm/dashboard-sdk`).

### Update `vtherm-config-schemas.json` via `test_schema_drift.py --update-schemas`

Running `pytest tests/test_schema_drift.py --update-schemas` against VTherm `v13` drops `STEP_AUTO_START_STOP` and `use_auto_start_stop_feature` from `vtherm-config-schemas.json` while preserving manual `device_classes` and `unit` annotations.

## Risks / Trade-offs

- **Third-party plugins anchoring on `core_auto_start_stop.*`** -> Mitigated by `on_missing` / fallback behavior in the plugin loader and explicit documentation in `CHANGELOG.md` under **For plugin authors**.
- **Previously saved `core_auto_start_stop` URLs** -> Navigating directly to `/vtherm/.../core_auto_start_stop.tab.main` falls back to the unknown-section behavior already tested in `panel-config.test.ts`.
- **Tests in `test_config_flow_driver.py` and `deprecation-notice.test.ts` reusing `auto_start_stop` as an arbitrary example** -> Replaced with valid VTherm 13 tabs/features (`window` for `tab_unavailable`, `heating_failure_detection` in deprecation notice tests) so test intent remains intact.

## Migration Plan

No config entry migration is needed in `vtherm_dashboard` (VTherm 13.0.0's own migration `2.5 -> 2.6` cleans up `use_auto_start_stop_feature` and `auto_start_stop_level` from stored entries). Rebuilding the frontend (`npm run build`) refreshes the static JS modules in `www/` without `plugins/core_auto_start_stop.js`.
