# Proposal

## Why

Versatile Thermostat `12.0.0-beta2` makes every thermostat read-only in the dashboard, although
nothing it changed breaks the embedded schema: its configuration version is still `2.5`, its
`config_schema.py` is identical to the one the dashboard describes, and every flow step plus
`finalize` is still present. The lock comes from the upper bound of
`SUPPORTED_VTHERM_VERSIONS = ">=10.6.6,<12.0"`, which turns the whole 12.x line into a hard stop
until the dashboard ships a matching bound. Users upgrade VTherm through HACS on their own schedule,
so a bound that lags one release behind keeps producing erroneous read-only dashboards.

The same file carries a second, silent drift: `MIN_VTHERM_API_VERSION = "0.11.0"` states in its
docstring that it must match `manifest.json`, which requires `vtherm_api>=0.13.1`, and no test
compares the two.

## What Changes

- Move the upper bound of the supported VTherm range from `<12.0` to `<13.0`, so the whole 12.x line
  is editable: `SUPPORTED_VTHERM_VERSIONS = ">=10.6.6,<13.0"`.
- Keep the range form, the constant name and the published `supported_vtherm_versions` field, so
  the WebSocket contract does not change and the rule stays "a floor plus the next excluded major".
- Keep pre-release tolerance: `12.0.0-beta1`, `12.0.0.beta1` and `12.0.0b1` normalise to `12.0.0`
  and are editable. A pre-release of the excluded major (`13.0.0-beta1`, normalised to `13.0.0`)
  is locked, which is the intended meaning of "12.x is the supported line".
- Align `MIN_VTHERM_API_VERSION` with the `vtherm_api` requirement of `manifest.json` (`0.13.1`),
  and add a test that fails when the two diverge.
- Record the new ceiling in the maintenance procedure of the contributing guide, in the WebSocket
  reference example and in the changelog.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: no requirement text changes, because the compatibility requirement
  already describes "the verified range" without naming its bounds. One requirement is added: the
  declared minimum `vtherm_api` version must equal the requirement of `manifest.json`, and a test
  must fail when they diverge.

## Impact

- `custom_components/vtherm_dashboard/const.py`: `SUPPORTED_VTHERM_VERSIONS` becomes
  `">=10.6.6,<13.0"`, `MIN_VTHERM_API_VERSION` becomes `"0.13.1"`, and both docstrings are updated.
- `custom_components/vtherm_dashboard/vtherm_config.py`: no logic change. `read_only_reason`
  evaluates whatever constraint the constant holds, and `parse_vtherm_version` already normalises
  pre-releases to their numeric release.
- `tests/test_vtherm_config.py`: the rule table flips the 12.x rows to editable and gains rows above
  the new ceiling; the declared-constant assertion follows. `tests/test_websocket_config.py`: the
  12.x cases move out of the read-only list. A new invariant test compares the constant with
  `manifest.json`.
- `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md`, `CHANGELOG.md`.
- No change to the plugin SDK constraint contract in `shared/version-constraints.json`, to the Home
  Assistant configuration schema, or to the frontend.
- Every VTherm release from `10.6.5` already requires `vtherm_api>=0.13.1`, and the `vtherm_api`
  surface the dashboard uses is identical from `0.11.0` through `0.14.1`, so raising the constant
  creates no new restart prompt on a supported installation.
