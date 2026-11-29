# Design

## Context

The dashboard is a Lit custom panel rendered inside Home Assistant. Every component styles itself with `css` template literals and consumes Home Assistant theme variables; `frontend/test/theme.test.ts` enforces that no literal color appears in any component stylesheet and that every used custom property is either a known Home Assistant variable or a `--vtherm-*` property that the dashboard defines itself.

The palette is taken from the HOLM Solar Optimizer card, sampled from its reference screenshot:

| Role         | Value     | Origin                                             |
| ------------ | --------- | -------------------------------------------------- |
| Blue accent  | `#5f9df7` | 18 % of its saturated pixels, the dominant accent  |
| Teal accent  | `#00b8a9` | 10 % of its saturated pixels, the secondary accent |
| Amber accent | `#c8a93d` | the small warm accent                              |

Its surfaces are deep blue-slate (`#0e151d` to `#16202a`), which is a dark theme. The dashboard must stay readable in a light Home Assistant theme too, so the palette keeps only the *hues and accents* of HOLM and derives its surfaces by mixing those accents into the Home Assistant `--card-background-color`. This is what makes a light theme work without a second hard-coded palette.

## Goals

- A recognizable VTherm identity, on by default.
- A one-click return to the Home Assistant theme.
- No fixed background or text color: readability survives custom, light and dark themes.
- State color is never the only signal.

## Non-goals

- A new persisted server-side setting. The choice is a browser preference.
- Changing the plugin contract, the widget grid geometry, or the configuration form layout.
- Theming Home Assistant itself.

## Decisions

### Decision: palette as self-defined `--vtherm-*` custom properties

The palette lives in one module as custom properties declared on the panel host:

```
:host { --vtherm-accent: #5f9df7; ... }
:host([appearance="home-assistant"]) { --vtherm-accent: var(--primary-color); ... }
```

Components keep consuming `var(--vtherm-accent)` and never a literal. This keeps `theme.test.ts` meaningful: the literal-color rule stays in force everywhere except the palette module, and `ownVariables()` already accepts `--vtherm-*` properties that the dashboard defines. The appearance switch becomes a single attribute on the host, so no component needs to know which appearance is active.

### Decision: surfaces by color mixing, not by fixed values

Each surface is `color-mix(in srgb, <accent> <n>%, var(--card-background-color))`, with `--card-background-color` alone as the fallback when `color-mix` is unsupported. A light theme therefore gets pale tints and a dark theme deep tints from the same declaration.

### Decision: appearance state on the panel host

`frontend/src/panel.ts` holds the appearance, reads and writes `window.localStorage` in a `try`/`catch` exactly as the thermostat grouping preference already does, and reflects the value as an attribute on its own host. A `vtherm-appearance-changed` event carries the choice from the top-bar control to the panel; the panel re-renders, and the CSS cascade repaints every descendant with no reload.

### Decision: state treatment from mode and action, on two channels
`tileState()` returns the mode and the action of the climate entity, and the tile draws them on two separate channels instead of folding them into one value: the **top border** carries the mode, the **background** carries the action. The derivation keeps the same reading order of the facts — unavailable wins, then the action when it is `heating` or `cooling`, then the mode `off` — but the two channels are computed independently, so a thermostat that is set to heat and has reached its setpoint keeps an orange border and a neutral background. Each channel maps to a pair of tokens: the top border to a mode token (`--vtherm-mode-heat`, `--vtherm-mode-cool`, `--vtherm-mode-active`, `--vtherm-mode-off`), the background to an action surface (`--vtherm-heating-surface`, `--vtherm-cooling-surface`, `--vtherm-idle-surface`). The existing action text and the alert icon stay in the markup, so no state relies on color.

This follows the HOLM Climate Card, whose ambient glow marks what the device is doing while its mode pills carry the mode, and answers the product request that the background symbolize `hvac_action` and the top border `hvac_mode`.

### Decision: a stable rotation of five pastel tints for the widget blocks
The widget grid gives every card a 3 px top border, like the `.kpi` blocks of the HOLM Solar Optimizer card, whose `border-top: 3px solid` distinguishes each figure. Five tokens, `--vtherm-block-1` to `--vtherm-block-5`, hold the pastel tints (`#5f9df7`, `#00b8a9`, `#e0a63c`, `#a78bfa`, `#f472b6`), each with an `-ink` variant mixed 65% toward the text color of the theme so that the 3:1 of a graphic mark holds on a pale tint in a light theme and on a deep tint in a dark theme. The tint of a card is the index of a small stable hash of its contribution identifier modulo five, not its position in the grid: a placement, a visibility or a sort change therefore never repaints the cards, and two neighbouring cards get different tints whenever their identifiers differ.

The `home-assistant` appearance maps the five tokens onto `--primary-color`, `--success-color`, `--warning-color`, `--error-color` and `--secondary-text-color`, so the rotation still exists without any literal color.

## Risks

| Risk                                                                             | Mitigation                                                                                                                                                            |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A VTherm color becomes invisible on some custom theme                            | Surfaces are mixed with the theme background; accents only ever tint, never replace text                                                                              |
| The literal-color test silently weakens                                          | The exception is a single file, asserted by its own test                                                                                                              |
| Color-only state signal                                                          | Every state keeps its text and, when relevant, an icon                                                                                                                |
| Two appearances drift apart                                                      | Both read the same token names; only the token values differ                                                                                                          |
| Two neighboring cards get the same tint, so the rotation reads as a single color | The hash spreads the five tints; five is the smallest count that still separates the common grids, and the decoration carries no meaning that a collision could break |
| A colored top border competes with the state border of a thermostat tile         | The mode channel of a tile owns its top border, and the rotation applies to the widget cards only, never to a tile                                                    |
| A pastel tint fails the 3:1 of a graphic mark on a pale theme                    | Each tint is used through its `-ink` variant, mixed toward the text color; the measured ratio is 4.10:1 or more in both default themes, recorded under task 6.4       |

## Migration

The dashboard has no stored appearance for existing users, so the default applies on the next load. The Home Assistant appearance reproduces the current rendering exactly.
