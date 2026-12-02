# Proposal

## Why

Issue #26: the power curves of the overview widgets must be drawn as steps, not as lines.
Versatile Thermostat computes the sensor `mean_power_cycle` once per cycle, and the value holds until
the next cycle. The sensor `total_power_active_boiler` is the sum of the powers of the active devices:
it jumps when a thermostat starts or stops asking the boiler for heat. A line between two samples draws
ramps that never happened, a power that rises or falls during a cycle while the real power stayed flat
and then changed at once. Steps show what the sensors say.

## What Changes

- The curve of the Energy widget (`core_power.widget.energy`) draws the mean power of the cycle as
  steps: each value holds until the next sample, and the last value holds until the end of the
  24-hour window.
- The curve of the widget Power asked of the boiler (`core_central_boiler.widget.boiler_power`) draws
  the total power asked as steps, in the same way. Its threshold stays a horizontal rule.
- The shared curve element of the widgets (`vtherm-history-curve`) can draw its series as steps when
  a widget asks for it. By default it keeps drawing a line, so the outdoor temperature widget, the only
  other widget that uses it, does not change.
- No change to `vtherm-time-chart`: it already draws steps for a series marked `step`, and its cursor
  already reads the value that holds at a time.

**BREAKING**: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: the requirements "Widget Énergie du thermostat" and "Widget Puissance demandée à
  la chaudière" state that their power curve is drawn as steps.

## Impact

- `frontend/src/native/widgets/history-curve.ts`: a new `step` property passed to the series.
- `frontend/src/native/widgets/core_power_energy.ts` and `core_central_boiler.ts`: set `step` on their
  curve.
- `frontend/test/detail-widgets.test.ts` and `global-widgets.test.ts`: tests for the step series of the
  two widgets and the unchanged line of the outdoor temperature.
- `docs/user/dashboard.md`: the descriptions of the Energy and Power asked of the boiler widgets.
- No change to the SDK, the Python integration, the translations or the plugin contract.
