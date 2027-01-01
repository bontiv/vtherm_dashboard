# Proposal

## Why

Versatile Thermostat 14 is in beta, but the dashboard currently verifies only versions `>=13.0,<14.0`. Its configurations are therefore read-only, and the changed meaning of equipment activity can make the dashboard report an incorrect central boiler demand.

## What Changes

- Support VTherm 13 and 14, including their pre-releases, while retaining the existing read-only safeguards for unknown and unsupported versions.
- Distinguish observed equipment activity from central boiler demand when VTherm supplies the new demand attributes; retain the VTherm 13 behavior when those attributes are absent.
- Count a running thermostat with a null HVAC action as unavailable in the global summary, rather than as idle.
- Verify configuration schemas, config flows and runtime behavior against reproducible VTherm 13 and 14 references; update the tests and documentation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: extend verified configuration compatibility to VTherm 14 and align the configuration experience with its verified config flows and schemas.
- `overview-widgets`: display boiler demand using the appropriate VTherm attributes and account for unknown HVAC actions.

## Impact

- The compatibility gate, configuration flow tests, central boiler widgets and thermostat summary.
- VTherm `14.0.0-beta1` publishes `devices_calling_for_boiler` and `is_calling_for_boiler` alongside observed activity. Its configuration schema and config flow files match the existing `13.0.0-alpha1` reference, and its configuration version remains `2.6`.
- Integration tests need independent VTherm 13 and 14 environments. VTherm 14 requires `vtherm_api>=0.15.0`; the dashboard's own minimum is assessed separately.
