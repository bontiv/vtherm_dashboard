# Proposal

## Why

Thermostat tiles currently use a static background tint to indicate whether a thermostat is heating or cooling. Adding a restrained background animation makes the active HVAC action immediately visible while preserving the existing text and icon cues.

## What Changes

- Add a browser preference that enables or disables thermostat tile animations.
- Enable the preference by default.
- Animate the background of a thermostat tile according to `hvac_action`: heating uses the flames ambience, cooling uses the frost ambience, and fan-only uses the wind ambience.
- Keep idle, off, unavailable, and alert states free of an active action animation.
- Add the preference to the existing Appearance configuration page and translate the control in English, French, and German.
- Respect reduced-motion preferences and prevent animation effects from covering tile content or changing its navigation behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: Add the HVAC action animation preference and its behavior on thermostat tiles.
- `internationalization`: Add the translated labels and help text for the tile-animation preference.

## Impact

- Affected frontend: thermostat tile rendering, Appearance page, panel preference state, appearance styles, and shell translation catalogs.
- No Home Assistant entity or Versatile Thermostat configuration is changed.
- The preference is stored in browser local storage and is independent per browser.
- A locally served copy of the MIT-licensed HOLM FX card runtime is bundled with the dashboard.
