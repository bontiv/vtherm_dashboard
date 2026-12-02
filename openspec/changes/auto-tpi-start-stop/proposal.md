# Proposal

## Why

The **Auto TPI learning** widget of a thermostat shows the state of the learning but cannot start or stop it. A user who wants to do so must leave the dashboard and call the service `versatile_thermostat.set_auto_tpi_mode` from Developer tools, or use the Equinox card or the Auto TPI learning card. Issue #32 asks for the same start and stop on the widget.

## What Changes

- The widget `core_tpi.widget.auto_tpi` draws one button that starts the learning when it is stopped and stops it when it runs (`active` or `bootstrap`). The button calls `versatile_thermostat.set_auto_tpi_mode` on the `climate` entity of the thermostat.
- While the learning is stopped, the widget also draws a switch **Reset the learning data**, off by default. Off, the start resumes the learning (`reinitialise: false`). On, the start erases the data (`reinitialise: true`) and the dashboard asks for a confirmation in a Home Assistant dialog first. Versatile Thermostat defaults to `reinitialise: true`, so the widget always sends the value.
- The button is disabled while the call is running, and a failed call shows its message in a Home Assistant alert inside the widget (the dashboard has no notification mechanism). The widget does not guess the new state: it follows the sensor `auto_tpi_learning`.
- The rule "the native widgets only show" gets one exception: this widget. Every other native widget stays read-only.
- The boost options of the Auto TPI learning card (Kint boost on stagnation, Kext compensation on overshoot) are **not** part of this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: the requirement "Affichage seul" allows the Auto TPI learning widget to call a service and draw its command; the requirement "Widget Apprentissage Auto TPI" describes the button, the switch, the confirmation and the error; the purpose line, which is not a requirement and is edited in the main spec, no longer says that every native widget is read-only.

## Impact

- Code: `frontend/src/native/widgets/core_tpi_auto.ts` (button, switch, dialog, call), `frontend/src/native/widgets/native-widget.ts` (header comment: widgets only show), `frontend/src/native/catalogs/core_tpi.ts` (texts in English, French and German), and the generated texts of `scripts/widget-texts.ts` if they list the widget keys.
- Tests: `frontend/test/detail-widgets.test.ts` (start, stop, reset with confirmation, error, disabled while calling) and `frontend/test/native-widgets.test.ts` (the test "never call a service" must exclude this widget or move to a list of read-only widgets).
- Docs: `docs/user/dashboard.md` (the widget no longer has "no button" and the section on read-only widgets), `docs/plugins/native-plugins.md` (native widgets only show, except this one), `CHANGELOG.md`.
- Dependencies: none. The SDK `Hass.callService(domain, service, data)` already exists; the `climate` entity goes in `entity_id` of the data. No Versatile Thermostat change.
