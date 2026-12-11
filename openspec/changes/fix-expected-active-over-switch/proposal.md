# Proposal

## Why

Issue #64: the Equipment widget of a thermostat over a switch shows "Expected active, off" while the room is at its setpoint and the
cycle says "ON 0 s". The widget shows this warning when `specific_states.should_device_be_active` is true and
`specific_states.is_device_active` is false, but for a thermostat over a switch these two values do not describe the same moment:

- `should_device_be_active` of a switch is true when its HVAC mode heats or cools and the on time of its **current cycle** is above
  zero. It says that the cycle has an ON part, not that the switch should be on now.
- `is_device_active` is the state of the relay **now**. During the OFF part of every cycle with an on time above zero, the relay is
  off by design, and the warning shows.
- When the thermostat stops asking for heat, Versatile Thermostat publishes the new `on_time_sec` at once (the widget shows "ON 0 s"),
  but the switch keeps the on time of the running cycle until the next one starts, so `should_device_be_active` stays true until then.

Versatile Thermostat knows whether the ON part of the cycle is running (`is_on_part_running` of the underlying switch), but it does
not publish it in the attributes of the climate entity, so the dashboard cannot compare like with like for a switch. For a thermostat
over a climate (`hvac_action`) and over a valve (the opening), both values are instant, and the warning is meaningful.

## What Changes

- The Equipment widget no longer shows "Expected active, off" for a thermostat over a switch (its attributes have
  `vtherm_over_switch`). It shows the activity of its equipment instead, as when the warning does not apply ("No active equipment" when no switch is on).
- The warning stays for a thermostat over a climate, over a climate with valve regulation, and over a valve.
- No change to Versatile Thermostat, to the translations or to the layout: the warning keeps its text for the other types.
- Update the user documentation of the Equipment card and the changelog.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: the requirement "Widget Équipements" no longer shows the alert "attendu actif, éteint" for a thermostat over a
  switch, and keeps it for the other types.

## Impact

- `frontend/src/native/widgets/runtime.ts`: `detailAttributes` gains a reader that tells whether the thermostat is over a switch.
- `frontend/src/native/widgets/core_details.ts`: `DevicesWidget.render` shows the warning only when the thermostat is not over a switch.
- Tests: `frontend/test/detail-widgets.test.ts`.
- `docs/user/dashboard.md`, `CHANGELOG.md`.
- No change to the SDK, to the WebSocket API, to the Python integration or to the catalogs.
