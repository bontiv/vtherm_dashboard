# Design

## Context

See proposal.md - Why. Three facts of the current code and of Home Assistant shape the approach:

- The marker of the temperature gauge reads the `temperature` attribute of the `climate` entity. Versatile Thermostat fills it from
  `current_state.target_temperature`, which is the setpoint it applies, so the gauge already marks 17 °C when an open window lowers a
  requested 21 °C to 17 °C. Removing the "Requested → applied" line loses no information that the page does not give elsewhere: the
  Alerts widget names the feature, and the Preset widget keeps the requested preset.
- `vtherm-gauge` checks `customElements.get("ha-gauge")` at each render, and draws either `ha-gauge` or its own SVG arc. In Home
  Assistant 2026.11 (frontend 20261028.4), `ha-gauge` has no chunk of its own: its code is copied into the chunks of `hui-gauge-card`
  and of the energy gauge cards, which Home Assistant loads only when such a card is shown. No npm package provides it: the npm
  package `home-assistant-frontend` was unpublished in 2021. So the drawing of a gauge depends on what the user opened before.
- The own arc has a radius of 40 and a band 8 wide, and marks the marker with a line from radius 30 to 48, across the band. The needle
  of `ha-gauge` is a small filled arrow on the inner half of its band, pointing outwards, filled with `--primary-text-color` and outlined
  with 1 px of `--card-background-color`, and rotated around the center of the arc.

## Goals / Non-Goals

**Goals:**

- One drawing of a gauge in every tab, whatever the user opened before, for every widget that uses `vtherm-gauge`.
- One written value per gauge.
- A marker that reads like the needle of Home Assistant.
- No change to what a screen reader announces.

**Non-Goals:**

- No change to the range, the colors of the level, the warning tone or the size of the gauge.
- No change to the other lines of the Temperature widget (outdoor temperature, regulated setpoint).
- No value written in the center of the arc: it stays under the arc, where it is today, so the arrow never covers it.

## Decisions

### Always draw our own arc

`vtherm-gauge` drops its `ha-gauge` branch and always renders its SVG arc, its `.value` text, its marker line of text and its
"unavailable" mention. The styles that only served `ha-gauge` (`ha-gauge`, `.warning ha-gauge`, `--gauge-color`) go with it.

Alternatives considered:

- Load `ha-gauge` ourselves by creating a Gauge card in memory with `window.loadCardHelpers()` and `createCardElement`, then render
  again on `customElements.whenDefined("ha-gauge")`. Rejected: it relies on an undocumented helper, and a gauge would still change its
  look the moment the chunk arrives.
- Port the code of `ha-gauge` (Apache-2.0) into the dashboard. Rejected: more code to keep, for a look that only the needle and the
  position of the text distinguish from our arc.
- A gauge library from npm (`svg-gauge`, `canvas-gauges`, `justgage`, `echarts`). Rejected: none looks like Home Assistant, two are
  unmaintained since 2022, and the frontend depends today only on `lit` and `dompurify`.

### Mark the marker with an arrow like the needle of Home Assistant

The marker becomes a filled SVG path, kept under the class `marker`: an arrow whose wide base (7 wide) sits inside the arc, at radius
28, closed by a half circle towards the center as the tail of the needle of `ha-gauge`, and whose rounded tip points outwards, near the outer edge of the band, at radius 42. It has the shape of the needle of `ha-gauge`,
but it is longer: a first version scaled to our band of 8 (radius 36 to 40) was too small to read on a card. It is drawn once at the left end of the arc and rotated around the center of the arc by `180° × share` of the marker, where
`share` is clamped to the range as for the level. It is filled with `--primary-text-color` and outlined with 1 px of
`--card-background-color`, so it stays visible on the level and on the track.

The shape is drawn by us, not copied from the source of `ha-gauge`, so no notice is needed.

### Keep the meter attributes on the wrapper

The `role="meter"`, `aria-label`, `aria-valuenow` and `aria-valuetext` stay on the wrapper `div`, and the drawing and the visible texts
stay `aria-hidden`, so assistive technologies announce the same thing.

### Remove the dead readers and the translation key

`requestedTarget` and `appliedTarget` of the runtime readers have no other caller, and `widget.temperature.requested` no other use, so
they are removed rather than left unused.

## Risks / Trade-offs

- [The gauge no longer follows the look of Home Assistant if Home Assistant changes its gauges] → Accepted: a constant look in every tab
  is worth more than following a component that is loaded only some of the time.
- [A plugin that styled or read `ha-gauge` inside the shadow root of `vtherm-gauge`] → It is not a documented part of the SDK. Mention in
  the changelog, for plugin authors, that `vtherm-gauge` never renders `ha-gauge`.
- [The tests define `ha-gauge` in one case to check the old branch] → The component test keeps a stub `ha-gauge` and now asserts that
  the gauge still draws its own arc with it.
- [Users who relied on "21 → 17 °C" to see their requested setpoint during a window opening] → The Alerts widget says that a feature
  changed the setpoint, and the Preset widget shows the preset asked for.
