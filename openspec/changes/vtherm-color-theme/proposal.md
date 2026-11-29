# Proposal

## Why

The preceding `minimum-ui-styling` change deliberately restricted the dashboard to Home Assistant theme colors. That restraint made the dashboard visually flat: every thermostat tile, widget and configuration card looks alike, and a user cannot tell at a glance which thermostat is heating, cooling, idle or off.

The product decision of this change is the opposite: the dashboard gets a **recognizable VTherm color identity**, derived from the palette of the HOLM Solar Optimizer card (deep slate surfaces, a blue accent, a teal accent and an amber accent), and it is the **default** appearance. The Home Assistant theme remains fully supported as an explicit user choice.

## What Changes

- Introduce a VTherm palette of self-defined `--vtherm-*` custom properties (surfaces, accents, and the four climate states) extracted from the HOLM card: `#5f9df7` blue, `#00b8a9` teal, `#e0a63c` amber, on theme-mixed surfaces.
- **BREAKING (visual):** the VTherm palette replaces the previous "restrained theme-derived accents only" baseline. The requirements of `minimum-ui-styling` that forbade fixed VTherm colors are amended accordingly.
- Add a user-facing appearance control next to the top-right "Configurer" entry of the top bar: "VTherm" (default) and "Home Assistant". The choice is persisted in the browser and applied to the whole panel.
- The VTherm appearance keeps Home Assistant text, divider and radius variables, and mixes its accents into `--card-background-color`, so light and dark Home Assistant themes both stay readable; it never hard-codes a background or a text color.
- Give thermostat tiles an instant visual state read from `hvac_mode` **and** `hvac_action`: heating, cooling, idle, off, plus unavailable and alert. Each state combines a tinted surface, a colored accent and an existing text or icon signal, so the color is never the only cue.
- Split the two facts of a thermostat tile into two visual channels, as the HOLM Climate Card does: the **action** (`hvac_action`) tints the background of the tile, and the **mode** (`hvac_mode`) colors its top border. Orange marks the heat mode, blue the cool mode, green any other active mode (`auto`, `heat_cool`, `dry`, `fan_only`) and grey the off mode. A thermostat that is set to heat but has reached its setpoint therefore keeps an orange border and a neutral background.
- Give every widget block a **colored top border** drawn from a palette rotation of five pastel tints — blue `#5f9df7`, teal `#00b8a9`, amber `#e0a63c`, violet `#a78bfa` and pink `#f472b6` — assigned by a stable function of the contribution identifier rather than by position, so the widget grid reads as a family of cards with distinct headers, in the manner of the HOLM Solar Optimizer card, without the color of a block changing when the placements change.
- Apply the palette to the three priority areas: thermostat tiles, overview and thermostat widgets, and native configuration cards.
- Extend the theme guard test so the palette literals are allowed in the single module that defines them, while every other component keeps using variables only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: Add the appearance selection control and the palette-driven thermostat tile states; the previous "restrained emphasis" requirement is superseded.
- `overview-widgets`: Add the VTherm palette requirement and supersede the "restrained widget state accents" requirement while keeping theme readability and semantic alerts.
- `config-form-layout`: Add the palette treatment for native configuration cards and field tiles.

## Impact

- `frontend/src/components/surface-styles.ts` and a new palette module: the `--vtherm-*` token definitions.
- `frontend/src/components/top-bar.ts` and `frontend/src/panel.ts`: the appearance control and the panel-level attribute.
- `frontend/src/components/thermostat-list.ts`: `hvac_mode` + `hvac_action` state presentation.
- `frontend/src/components/widgets.ts`: the stable rotation of five tints and the top border of the widget cards.
- `frontend/src/components/overview/*` and `frontend/src/native/native-tab.ts`: palette consumption.
- `frontend/test/theme.test.ts`: the literal-color rule becomes "literals allowed only in the palette module".
- `openspec/changes/minimum-ui-styling/specs/*`: the deltas are amended so the two changes stay coherent.
- `docs/user/dashboard.md`: the appearance control and the meaning of the tile colors.
