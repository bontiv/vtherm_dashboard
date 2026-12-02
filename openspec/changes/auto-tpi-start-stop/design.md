# Design

## Context

See `proposal.md` for the motivation.

- `core_tpi_auto.ts` is a Lit widget (`AutoTpiWidget`) that reads the sensor `auto_tpi_learning` and draws it in a `vtherm-widget-card`. It redraws only when an entity it reads changes (`readEntities`), and the base class `NativeWidget` says that no native widget calls a service.
- The widget is already hidden when TPI is not used, when the option Auto TPI is off, or when the state is `disabled`. These are the cases in which `set_auto_tpi_mode` raises `ServiceValidationError`, so the button never shows in a case that cannot work.
- `Hass.callService(domain, service, data?)` of the SDK has no `target` argument. Home Assistant accepts `entity_id` in the data of a service call, so the `climate` entity (`runtime.climateId`) goes there.
- `components/ha.ts` has `renderButton`, `renderAlert` and `renderDialog`. Each draws the Home Assistant component (`ha-button`, `ha-alert`, `ha-dialog`) or a plain fallback, as the spec "Contrôle Home Assistant en priorité" requires. `ha-switch` is in `HA_CONTROLS`; `ha-checkbox` is not.
- Versatile Thermostat defaults `reinitialise` to `true`, and the Auto TPI learning card sends `false` unless its box is ticked. Versatile Thermostat does not declare the two boost fields of the card in its `services.yaml`.

## Goals / Non-Goals

**Goals:**
- Start, resume, restart and stop the learning from the widget with the same service as the cards.
- No loss of learning data by one click.

**Non-Goals:**
- The boost options (`allow_kint_boost_on_stagnation`, `allow_kext_compensation_on_overshoot`): they depend on the version of Versatile Thermostat and are left for a later change.
- A command in any other native widget. The exception is limited to this widget.
- A generic "native widget with commands" mechanism in the SDK or in `NativeWidget`.

## Decisions

**One button that follows the sensor.** The label comes from the state of the sensor: `off` gives "Start", `active` and `bootstrap` give "Stop". The widget keeps no optimistic state; it redraws when Versatile Thermostat updates the sensor. Alternative: two buttons (Resume and Restart). Rejected: one of them would be wrong in every state, and "restart" is the destructive action that deserves a deliberate step.

**Resume by default, reset behind a switch and a confirmation.** `reinitialise` is always sent: `false` by default, `true` only when the switch is on and the user confirms in `renderDialog`. The switch is a `ha-switch` in a labelled row (fallback: a native checkbox, as `contribution-host.ts` does), and goes back off after every call. Alternatives: the default of Versatile Thermostat (`true`), rejected because one click erases the data; a confirmation on every start, rejected because resuming loses nothing. Stopping does not ask: it loses nothing and sends `reinitialise: false`.

**State of the widget, kept in the element.** Three fields: `resetData` (the switch), `confirming` (the dialog is open) and `busy` (a call runs), plus `error` (the text of the last failure). They are reactive properties of `AutoTpiWidget`. The call is a method of the widget that sets `busy`, clears `error`, awaits `hass.callService` and catches. The dialog and the alert are drawn inside the card, in the widget's shadow root, so no global state is needed.

**The error is an alert in the widget.** The dashboard has no toast or notification mechanism, and the Auto TPI learning card's `hass-notification` event would have no listener there. `renderAlert("error", message)` shows the message of the error that Home Assistant returns (the `message` of the rejection, or the text of the error when it has none), and the next click clears it. Alternative: write to the console only, rejected by the spec.

**Texts through the generated catalogs.** The new keys (`widget.auto_tpi.start_button`, `stop_button`, `reset_label`, `reset_title`, `reset_body`, `reset_confirm`, `cancel`, `error`) go in `scripts/widget-texts.ts` in English, French and German, then `npm run catalogs:generate` rewrites `catalogs/core_tpi.ts`. The catalogs are not edited by hand.

**Tests drive the widget with the fake `hass`.** `FakeHass.callService` records the calls (`serviceCalls`, already used by `native-widgets.test.ts`). The test "never call a service" lists the widgets it covers: Auto TPI is not one of them, and gets its own test that it calls the service only from its button.

## Risks / Trade-offs

- [A non-admin user can start or stop the learning, because the widget does not check `hass.user.is_admin`] → Home Assistant applies its own permissions to the service call, and a refusal shows in the alert. The dashboard does not gate the other writing widgets either.
- [The sensor changes a few seconds after the service answers, so the button may show the old label] → The button is disabled only during the call; the label follows the sensor. A longer wait would need a state that the spec forbids ("no supposed state").
- [The first writing widget of the native plugins sets a precedent] → The spec names the exception and the test lists the read-only widgets, so a second command needs a change of the spec.
- [Without `ha-switch` or `ha-dialog` (older Home Assistant, or outside it)] → `renderDialog` and the checkbox fallback keep the start and the confirmation available.

## Open Questions

- Whether the SDK `Hass.callService` should get the `target` argument of Home Assistant. It is not needed here (`entity_id` in the data works) and would change the contract of the SDK, so it is out of this change.
