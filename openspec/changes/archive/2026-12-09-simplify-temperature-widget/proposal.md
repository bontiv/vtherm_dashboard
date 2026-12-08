# Proposal

## Why

Issue #42 asks to clean up the Temperature widget of a thermostat, and both of its points still hold on `master` (0.3.1):

- The line "Requested → applied" (`widget.temperature.requested`) shows the setpoint asked for and the one a feature applies instead,
  for example `21 → 17 °C` with an open window. The gauge already marks the setpoint that applies, and the Alerts widget already says
  which feature changed it (`target_temp_window_eco`, `target_temp_power`, `target_temp_central_mode`…), so the line repeats what the
  page says elsewhere, in a form that users read as noise.
- The value of the gauge is written twice, but only sometimes. `vtherm-gauge` draws `ha-gauge` when it is defined, gives it `valueText`,
  which `ha-gauge` writes inside its arc, and then writes the same text again in its own `<span class="value">` under the drawing.
  Home Assistant defines `ha-gauge` only once it has loaded the Gauge card or an energy gauge card in the tab: the component ships in
  their chunks only, and no npm package provides it. After a reload of the panel, every gauge is the fallback arc with a line across it
  and the value written once; after a visit to a dashboard with a Gauge card, every gauge is `ha-gauge` with its value written twice.
  This affects every gauge of the dashboard: the room temperature, but also the humidity, the valve opening, the TPI error, the boiler
  and the power gauges.

## What Changes

- Remove the line "Requested → applied" from the Temperature widget, with its translation key in English, French and German. The gauge
  keeps the setpoint that applies as its marker, and the outdoor temperature and the regulated setpoint lines do not change.
- `vtherm-gauge` always draws its own SVG arc and never `ha-gauge`, so a gauge looks the same whatever Home Assistant loaded before.
  Its value is written once, under the arc, followed by the line of the marker ("Setpoint 21 °C") and the mention "unavailable".
- The marker of a gauge, such as the setpoint, becomes an arrow on the arc, like the needle of Home Assistant, instead of a line that
  crosses the arc.
- The accessible name, `aria-valuetext` and the other attributes of the meter do not change: a screen reader announces the same thing.
- Update the user documentation of the Temperature widget and the changelog.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: the requirement "Widget Température" no longer shows "demandée → appliquée" (its two scenarios about it are
  removed), and the requirement "Composants de présentation" states that a gauge always uses its own drawing, writes its value once
  and marks its marker with an arrow on the arc.

## Impact

- `frontend/src/native/widgets/core.ts`: `TemperatureWidget.render` loses the `requested` row and its two reads.
- `frontend/src/native/widgets/runtime.ts`: `requestedTarget` and `appliedTarget` lose their only caller and are removed.
- `scripts/widget-texts.ts`: the key `widget.temperature.requested` is removed in the three languages, then
  `frontend/src/native/catalogs/core.ts` is regenerated with `npm run catalogs:generate` (it is a generated file).
- `frontend/src/components/overview/gauge.ts`: the `ha-gauge` branch and its styles (`ha-gauge`, `.warning ha-gauge`, `--gauge-color`)
  are removed, and the marker line becomes an arrow. Every widget that uses `vtherm-gauge`, native or from a plugin, benefits without
  change. For plugin authors, `vtherm-gauge` never renders `ha-gauge` any more.
- Tests: `frontend/test/native-widgets.test.ts`, `frontend/test/overview-components.test.ts` (the test "drawn by ha-gauge when it is
  defined" is rewritten) and `frontend/test/detail-widgets.test.ts` (the humidity test reads the `.value` text, which stays).
- `docs/user/dashboard.md`, `CHANGELOG.md`.
- No change to the SDK, to the WebSocket API, to the Python integration or to the layout sizes: the card loses a line, and the gauge a
  line of text when `ha-gauge` was defined, so no card needs more rows than before.
