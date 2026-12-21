# Design

## Context

See the proposal for motivation and the delta specs for behavior. The placement engine resolves widget contributions before `VThermWidgetsPage` filters their visibility; `VThermWidgets` currently renders every remaining entry as a separate card. Native contributions belong to different plugins, with plugin-specific translations and visibility conditions. The engine retains removed and replaced slots internally but exposes only active entries to the page.

The thermostat's measurement ages currently belong to Alerts; window, safety, motion, boiler and equipment cards include details beyond their simple states. The presence manager publishes a thermostat-specific configured flag and state, independently of the global presence sensor.

## Goals / Non-Goals

**Goals:**

- Compose the two shared presentations from independently visible native contributions without discarding their identity or details.
- Give global status rows and thermostat measurement-age rows a consistent icon, title and value presentation, and make the global central-mode row changeable.
- Preserve existing third-party contribution formats, components and per-target removal or replacement while applying the agreed card-edge placement rule.
- Omit unknown values from thermostat Status without interpreting them as inactive; preserve unavailable states, error reporting, accessibility and existing localization.

**Non-Goals:**

- A public API for third-party rows, automatic inspection of plugin contents, configurable grouping or controls other than the global central-mode selector.
- Changing how placement operations resolve, how thermostat alerts are evaluated, or how history is fetched.

## Decisions

### Compose cards after contribution resolution

Keep the original native contributions and IDs in the placement engine, including their individual visibility predicates. Add a private, explicit native presentation mapping from contribution ID to its primary card and to its state, mode/action and residual-detail fragments. A new native thermostat presence contribution supplies the local presence row. Each fragment retains its owning contribution ID: if that contribution is removed, replaced or invisible, none of its fragments is rendered.

Build a page-level presentation model after placement resolution, using the resolved slots and visibility results. Gather all visible native state fragments into one status card per page and gather thermostat mode, preset and TPI fragments into one Mode and action card. Preserve the resolved relative order of fragments within each card. Render residual details in their existing detailed cards where useful, without an empty card when no residual detail remains. Global status rows and thermostat measurement ages use a consistent icon, translated title and value; the row's accessible name includes its title and value. Cards grow with their content.

Each fragment has its own contribution host and widget instance, even when two fragments retain the same contribution ID. The host uses
that ID for display and change detection within each instance, not as a global key; subscriptions and error handling are independent.

### Change the global central mode and separate boiler details

Render the global central-mode row with the current option and the options published by its `select` entity. An administrator selecting an option calls Home Assistant's `select.select_option` service; the row continues to reflect the entity state rather than optimistically claiming success. A missing or unavailable entity, an entity with no options, or a non-administrator session is not interactive. Surface a service failure through a translated error in the row.

Keep only the central boiler's on/off row in the global status card. The same native contribution owns a separate autonomous details card for boiler readiness, activation delay, the active-equipment gauge and requester list. Preserve its native ID and the existing power-request chart contribution. This retains the placement target while avoiding an extra status-card control or loss of boiler diagnostics.

This explicit mapping avoids inferring meaning from rendered DOM, and leaves third-party custom elements, their `hass` properties, sizes, error isolation and card surfaces unchanged. A monolithic replacement native widget was rejected: it would bypass the individual visibility and replacement/removal semantics of contributions from different plugins.

### Maintain target identity and place third-party cards at card edges

Retain the engine's slot-resolution rules and add the minimum typed, read-only presentation metadata needed by the page to identify a grouped target, its resolved replacement chain and placement relations, including hidden, replaced and removed slots. The public plugin contribution format does not change. Resolve replacements and removals before visibility and composition; do not generate a native fragment merely because its source data exists.

The primary presentation for `core.widget.mode`, `core_presets.widget.preset` and `core_tpi.widget.heating` is Mode and action. The primary presentation of an old simple state contribution, including central mode, global presence, safety, motion, window, load shedding, locking and thermostat boiler demand, is the status card. For a contribution with a remaining detailed card, its principal information determines its primary presentation; Alerts and Devices retain their own detailed cards as their primary presentations.

A third-party `before` or `after` a grouped native target is placed at the corresponding edge of that primary card, even when the target's original position was between other grouped entries. A replacement renders as a separate, unchanged third-party card at the target's resolved card position; other native fragments in the shared card remain. Contributions targeting the replacement follow the replacement, not the original shared card. Stable resolved order is retained within each side of a card and between unrelated third-party cards. If no native fragment remains visible, use the logical slot as the placement anchor without drawing an empty shared card. Test hidden targets, chained replacements, removals and conflicting visual interleaving explicitly.

The old global placement order cannot simultaneously put one physical card around all states and insert a third-party card between two of its rows. The user chose the single-card boundary over the old interleaving. Document this visual-order exception without changing the engine's missing-target, warning or dependency behavior.

### Preserve ownership, details and source semantics

- Keep global presence based on the configured central sensor. For local presence, read the configured thermostat's `presence_manager.presence_state` from the thermostat climate attributes, using `is_presence_configured` and effective configuration to establish applicability. Preserve `on`, `off` and `unavailable` distinctly; omit an `unknown` value from thermostat Status. Do not infer local presence from the central sensor or a stale binary sensor; if the manager is missing or the thermostat unavailable, report an unavailable state rather than absence.
- Move the two measurement ages out of Alerts into the status card with the existing relative-age component, refresh, tooltip, safety-delay warning and effective inherited safety settings. Present each as an icon, a translated indoor/outdoor measurement title and its relative age. Keep all other alerts, severity and underlying-equipment tooltips.
- Move the window, motion, safety, boiler and equipment state lines into the status card. Preserve their remaining details: temperature-based automatic window detection, bypass and the configured `window_action`; motion activity; imposed safety share; thermostat boiler demand; equipment states and alert details. The window sensor falls back to its entity state when the manager has no sensor value. Use a window icon and the title “Temperature” for the automatic-detection row; omit `unknown` values and never show “None”. The “Action when open” value is the effective configured action, not the instantaneous state of the thermostat.
- Place mode, action, reason, applied central mode, current fan mode, preset, timed-preset details, TPI requested power and available ON/OFF durations in Mode and action. Keep sleep and override state in Status and retain override-resumption details. Display the HVAC ventilation action in both cards by explicit decision.
- Preserve each condition separately: a missing optional feature hides its row, while an applicable unavailable source reports unavailable. Omit only `unknown` values from thermostat Status; do not treat them as inactive. An unavailable climate must not yield inactive sleep, inhibition, override or boiler demand. Existing unrecognized mode values remain visible rather than being coerced.

Use the existing plugin catalogs and translated shared components rather than cross-plugin hard-coded strings. Keep relative age dates keyboard-accessible, status text and icons alongside semantic color, and the 360 px no-horizontal-overflow behavior. Row fragments subscribe only to entities and configuration they read; avoid remounting charts or restarting history fetches when another row changes.

### Handle layout as presentation, not an SDK grouping feature

Use one-column-wide cards in the current responsive grid; their height expands to fit all rows. Shared cards deliberately ignore the
sizes declared by their individual contributions because one card cannot honor conflicting sizes; standalone details retain their own
declared size. Keep `grid-auto-flow` non-dense and preserve keyboard order in the resulting DOM. Leave chart dimensions and the Home
Assistant card fallback unchanged. A grouping field on public widget definitions was rejected because third-party row participation is
explicitly out of scope.

## Risks / Trade-offs

- **Existing target semantics and moved order** → Keep original contribution IDs, owner-gate all fragments, record resolved placement lineage, and test before/after/replace/remove including replacement chains and hidden anchors. Document that a third-party card cannot interleave the grouped rows.
- **Stale or unknown presence** → Read the thermostat manager's published state rather than treating a retained binary sensor value as authoritative; test unknown and unavailable separately.
- **Information or alert loss while moving fields** → Inventory each moved contribution and its residual content; compare old and new rendered output for active, inactive, unavailable and inherited configurations.
- **Large card stretches neighboring grid rows** → Exercise long lists, responsive widths and long translations with the real grid; retain the existing growing-row behavior and no clipping.
- **Cross-plugin translations or unnecessary redraws** → Resolve texts through their owning catalogs and test live language/theme changes and unrelated entity updates.
- **Central-mode service failure or option drift** → Read options and current value from the Home Assistant entity, wait for its published state, and show service failures explicitly.
- **Window configuration confused with current behavior** → Label the temperature-based detector explicitly, show its configured action from effective values, and test inherited actions and absent/unknown manager values.

## Migration Plan

Ship the new presentation with the frontend and catalog updates together. No user-data migration or new dependency is required. Document the changed native card layout, individual native contribution targets and the placement edge rule for plugin authors. Reverting the frontend restores the previous separate cards; no persisted layout needs conversion.
