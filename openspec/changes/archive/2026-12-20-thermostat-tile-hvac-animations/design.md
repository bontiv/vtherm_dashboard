# Design

## Context

Thermostat tiles already derive `actionVisual` from `hvac_action` and expose mode, action, preset, and alert classes. The Appearance page already stores a browser-only preference and dispatches a panel event. The change should extend that established pattern without adding server configuration or changing the thermostat entity model.

## Goals / Non-Goals

**Goals:**
- Add a browser-only setting that is enabled by default.
- Map the live `hvac_action` values to three restrained background effects.
- Repaint tiles immediately when the setting changes.
- Preserve existing static state colors, text, alerts, accessibility, and navigation.
- Respect `prefers-reduced-motion`.

**Non-Goals:**
- No animations on the Dashboard overview widgets.
- No changes to Lovelace or external card configuration.
- No use of HOLM FX as a Lovelace dependency or wrapper.
- No server-side persistence or per-thermostat settings.

## Decisions

- Vendor the MIT-licensed `holm-fx-card` runtime in the integration static assets and load it locally. Create one `holm-fx-card` background element per active animation-capable tile.
- Map `heating` and `preheating` to `flammes`, `cooling` to `givre`, and `fan` or `fan_only` to `vent`. Keep the card content as the readable foreground and give the effect no pointer interception.
- Store the preference in `localStorage` under a dedicated dashboard key. Missing or invalid values resolve to enabled, matching the existing default-preference pattern.
- Add a boolean `hvacAnimations` property to the panel and pass it to `vtherm-thermostat-list` so activation and deactivation repaint immediately. The Appearance page dispatches one typed event, as for the existing appearance choice.
- Add a `prefers-reduced-motion: reduce` guard. When active, no keyframes run and the tile retains its static tint.
- Keep all effects behind the content, constrained to the card, and stop them outside the viewport. Performance and accessibility trade-offs favor short low-density effects and reduced-motion support.

## Risks / Trade-offs

- [Excessive motion or battery use] -> Mitigate with HOLM FX viewport pauses, low frame limits, reduced-motion support, and no effect for idle/off states.
- [Animations reduce text contrast] -> Mitigate with low-opacity overlays and keep all existing text and static state cues above the effect.
- [Third-party theme colors vary] -> Reuse existing VTherm state tokens and theme fallbacks rather than fixed content colors.
- [Browser storage is unavailable] -> Default to enabled for the current session and keep the setting usable without persistence.

## Migration Plan

- Existing users receive the default enabled behavior with no server migration.
- Invalid or missing browser storage falls back to enabled.
- Disabling the setting only changes browser presentation; it is fully reversible without reload or entity changes.
