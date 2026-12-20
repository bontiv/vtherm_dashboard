# Design

## Context

See the proposal for motivation and the delta specs for behavior. The placement engine resolves widget contributions before `VThermWidgetsPage` filters their visibility; `VThermWidgets` currently renders every remaining entry as a separate card. Native contributions belong to different plugins, with plugin-specific translations and visibility conditions. The engine retains removed and replaced slots internally but exposes only active entries to the page.

The thermostat's measurement ages currently belong to Alerts; window, safety, motion, boiler and equipment cards include details beyond their simple states. The presence manager publishes a thermostat-specific configured flag and state, independently of the global presence sensor.

## Goals / Non-Goals

**Goals:**

- Compose the two shared presentations from independently visible native contributions without discarding their identity or details.
- Preserve existing third-party contribution formats, components and per-target removal or replacement while applying the agreed card-edge placement rule.
- Avoid interpreting unknown values as inactive and preserve error reporting, accessibility and existing localization.

**Non-Goals:**

- A public API for third-party rows, automatic inspection of plugin contents, configurable grouping or new controls.
- Changing how placement operations resolve, how thermostat alerts are evaluated, or how history is fetched.

## Decisions

### Compose cards after contribution resolution

Keep the original native contributions and IDs in the placement engine, including their individual visibility predicates. Add a private, explicit native presentation mapping from contribution ID to its primary card and to its state, mode/action and residual-detail fragments. A new native thermostat presence contribution supplies the local presence row. Each fragment retains its owning contribution ID: if that contribution is removed, replaced or invisible, none of its fragments is rendered.

Build a page-level presentation model after placement resolution, using the resolved slots and visibility results. Gather all visible native state fragments into one status card per page and gather thermostat mode, preset and TPI fragments into one Mode and action card. Preserve the resolved relative order of fragments within each card. Render residual details in their existing detailed cards where useful, without an empty card when no residual detail remains. A card has a translated title, one vertical list, an accessible row label and value, and grows with its content.

This explicit mapping avoids inferring meaning from rendered DOM, and leaves third-party custom elements, their `hass` properties, sizes, error isolation and card surfaces unchanged. A monolithic replacement native widget was rejected: it would bypass the individual visibility and replacement/removal semantics of contributions from different plugins.

### Maintain target identity and place third-party cards at card edges

Retain the engine's slot-resolution rules and add the minimum typed, read-only presentation metadata needed by the page to identify a grouped target, its resolved replacement chain and placement relations, including hidden, replaced and removed slots. The public plugin contribution format does not change. Resolve replacements and removals before visibility and composition; do not generate a native fragment merely because its source data exists.

The primary presentation for `core.widget.mode`, `core_presets.widget.preset` and `core_tpi.widget.heating` is Mode and action. The primary presentation of an old simple state contribution, including central mode, global presence, safety, motion, window, load shedding, locking and thermostat boiler demand, is the status card. For a contribution with a remaining detailed card, its principal information determines its primary presentation; Alerts and Devices retain their own detailed cards as their primary presentations.

A third-party `before` or `after` a grouped native target is placed at the corresponding edge of that primary card, even when the target's original position was between other grouped entries. A replacement renders as a separate, unchanged third-party card at the target's resolved card position; other native fragments in the shared card remain. Contributions targeting the replacement follow the replacement, not the original shared card. Stable resolved order is retained within each side of a card and between unrelated third-party cards. If no native fragment remains visible, use the logical slot as the placement anchor without drawing an empty shared card. Test hidden targets, chained replacements, removals and conflicting visual interleaving explicitly.

The old global placement order cannot simultaneously put one physical card around all states and insert a third-party card between two of its rows. The user chose the single-card boundary over the old interleaving. Document this visual-order exception without changing the engine's missing-target, warning or dependency behavior.

### Preserve ownership, details and source semantics

- Keep global presence based on the configured central sensor. For local presence, read the configured thermostat's `presence_manager.presence_state` from the thermostat climate attributes, using `is_presence_configured` and effective configuration to establish applicability. Preserve `on`, `off`, `unknown` and `unavailable` distinctly. Do not infer local presence from the central sensor or a stale binary sensor; if the manager is missing or the thermostat unavailable, report an unavailable state rather than absence.
- Move the two measurement ages out of Alerts into the status card with the existing relative-age component, refresh, tooltip, safety-delay warning and effective inherited safety settings. Keep all other alerts, severity and underlying-equipment tooltips.
- Move the window, motion, safety, boiler and equipment state lines into the status card. Preserve their remaining details: automatic window detection, bypass and effect; motion activity; imposed safety share; boiler readiness, scheduled activation, threshold and requester links; equipment states and fan-related details. Avoid empty residual cards. Alerts that repeat an active state remain when needed to preserve severity or diagnostic context.
- Place mode, action, reason, preset, timed-preset details, TPI requested power and available ON/OFF durations in Mode and action. Move applied central mode, sleep and override state to the status card; retain override-resumption details. Display fan mode and, when provided, ventilation action in the status card; ventilation action is also retained in Mode and action by explicit decision.
- Preserve each condition separately: a missing optional feature hides its row, while an applicable unavailable source reports unavailable. An unavailable climate must not yield inactive sleep, inhibition, override or boiler demand. Existing unrecognized mode values remain visible rather than being coerced.

Use the existing plugin catalogs and translated shared components rather than cross-plugin hard-coded strings. Keep relative age dates keyboard-accessible, status text and icons alongside semantic color, and the 360 px no-horizontal-overflow behavior. Row fragments subscribe only to entities and configuration they read; avoid remounting charts or restarting history fetches when another row changes.

### Handle layout as presentation, not an SDK grouping feature

Use one-column-wide cards in the current responsive grid; their height expands to fit all rows. Keep `grid-auto-flow` non-dense and preserve keyboard order in the resulting DOM. Leave chart dimensions and the Home Assistant card fallback unchanged. A grouping field on public widget definitions was rejected because third-party row participation is explicitly out of scope.

## Risks / Trade-offs

- **Existing target semantics and moved order** → Keep original contribution IDs, owner-gate all fragments, record resolved placement lineage, and test before/after/replace/remove including replacement chains and hidden anchors. Document that a third-party card cannot interleave the grouped rows.
- **Stale or unknown presence** → Read the thermostat manager's published state rather than treating a retained binary sensor value as authoritative; test unknown and unavailable separately.
- **Information or alert loss while moving fields** → Inventory each moved contribution and its residual content; compare old and new rendered output for active, inactive, unavailable and inherited configurations.
- **Large card stretches neighboring grid rows** → Exercise long lists, responsive widths and long translations with the real grid; retain the existing growing-row behavior and no clipping.
- **Cross-plugin translations or unnecessary redraws** → Resolve texts through their owning catalogs and test live language/theme changes and unrelated entity updates.

## Migration Plan

Ship the new presentation with the frontend and catalog updates together. No user-data migration or new dependency is required. Document the changed native card layout, individual native contribution targets and the placement edge rule for plugin authors. Reverting the frontend restores the previous separate cards; no persisted layout needs conversion.
