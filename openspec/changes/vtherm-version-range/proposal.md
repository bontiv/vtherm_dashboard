# Proposal

## Why

Issue #13: with a pre-release of Versatile Thermostat such as `11.0.0.beta1`, every thermostat is
read-only. The installed version is read with a strict PEP 440 parser. `11.0.0.beta1` is not a valid
PEP 440 version (`11.0.0b1` is), so the parser fails, the version counts as "unknown", and the lock
applies. The rule is also too narrow: it accepts exactly one major version (`11`), so users of the
10.x line, which the dashboard could edit, are locked out too.

## What Changes

- Replace the single supported major version by a supported version range, declared once, for
  example `>=10.6.6,<12.0` (the project's constraint parser needs `major.minor` at least, so `<12.0` is how `<12` is written).
- Compare only the numeric release of the installed version (`major.minor.patch`). Any pre-release,
  development or build suffix, and any non-standard spelling such as `.beta1` or `-rc1`, is ignored.
  A pre-release of a supported release is therefore supported.
- A version that has no readable numeric release stays "not verified" and read-only, as today.
- Declare the supported range to clients in the thermostat list. It replaces the field
  `supported_vtherm_major`, which nothing reads. `read_only_reason` keeps its code.
- **BREAKING**: the field `supported_vtherm_major` of the thermostat list is removed. Versions accepted today stay accepted.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: the requirements "Compatibilité avec la version de Versatile
  Thermostat" and "Versions déclarées au tableau de bord" change. The first replaces the single
  verified major version by a supported range and states how the installed version is read. The
  second declares the range.

## Impact

- `custom_components/vtherm_dashboard/const.py`, `vtherm_config.py`, `websocket_api.py`.
- `docs/reference/websocket-api.md`, `docs/contributing/config-flow-driver.md`, `CHANGELOG.md`.
- Tests: `tests/test_vtherm_config.py`, `tests/test_websocket_config.py`,
  `tests/test_config_flow_driver.py`; frontend fixtures that mention `supported_vtherm_major`, which are cleaned.
- Relates to the unarchived change `vtherm-presets-version-gate`, which adds a requirement to the
  same capability and does not touch the two requirements modified here.
