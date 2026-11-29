# Design

## Context

The dashboard is a Lit custom panel rendered inside Home Assistant. Every component styles itself with `css` template literals and consumes Home Assistant theme variables; `frontend/test/theme.test.ts` enforces that no literal color appears in any component stylesheet and that every used custom property is either a known Home Assistant variable or a `--vtherm-*` property that the dashboard defines itself.

The palette is taken from the HOLM Solar Optimizer card, sampled from its reference screenshot:

| Role | Value | Origin |
| --- | --- | --- |
| Blue accent | `#5f9df7` | 18 % of its saturated pixels, the dominant accent |
| Teal accent | `#00b8a9` | 10 % of its saturated pixels, the secondary accent |
| Amber accent | `#c8a93d` | the small warm accent |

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

### Decision: state treatment from mode and action together

`tileState()` currently returns the action. It gains the mode, and a single derived `visual` value: `heating`, `cooling`, `idle`, `off`, `unavailable`. The derivation orders the facts: unavailable wins, then the action when it is heating or cooling, then the mode when it is off, then idle. Each value maps to a surface tint, an accent border and a dot, and the existing action text and alert icon remain in the markup.

## Risks

| Risk | Mitigation |
| --- | --- |
| A VTherm color becomes invisible on some custom theme | Surfaces are mixed with the theme background; accents only ever tint, never replace text |
| The literal-color test silently weakens | The exception is a single file, asserted by its own test |
| Color-only state signal | Every state keeps its text and, when relevant, an icon |
| Two appearances drift apart | Both read the same token names; only the token values differ |

## Migration

The dashboard has no stored appearance for existing users, so the default applies on the next load. The Home Assistant appearance reproduces the current rendering exactly.
