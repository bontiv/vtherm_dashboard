# Design

## Context

See `proposal.md` - Why. Today alert detection in the frontend is split across two disconnected implementations and missing from the third surface:

- `frontend/src/components/thermostat-list.ts` (`VThermThermostatList`) reads only `current_temperature`, `temperature`, `hvac_action`, `preset_mode`, and `state` (`hvac_mode`). It never inspects active alerts (`specific_states.messages`, `safety_manager`, `heating_failure_detection_manager`, `is_ready`, `unavailable_underlying_entities`, `inhibition`), and dims `off` thermostats with `opacity: 0.82` even when safety mode turned them off.
- `frontend/src/native/widgets/core.ts` (`AlertsWidget`, `core.widget.alerts`) reads `messages`, `is_ready`, `unavailable_underlying_entities`, and `inhibition`, but never reads `heating_failure_detection_manager` (`heating_failure_state`, `cooling_failure_state`) nor falls back to `safety_manager.safety_state === "on"`.
- `frontend/src/native/widgets/home.ts` (`alertOf`) and `core_overview.ts` (`SummaryWidget`, `core.widget.summary`) read `ALERT_MESSAGES`, `heating_failure_detection_manager`, and `unavailable_underlying_entities`, but omit `safety_manager.safety_state === "on"` fallback, `is_ready === false` / `not_initialized`, and `inhibition.inhibited === true`, and render every alert icon with `--warning-color`.

Relevant project constraints:
- Vite builds `frontend/src/index.ts` (shell) and `frontend/src/native/plugins/*.ts` (native plugins) in one Rollup graph with shared chunks (`frontend/vite.config.ts`).
- `frontend/test/theme.test.ts` enforces that every color literal lives exclusively in `frontend/src/components/appearance.ts` and every CSS custom property used in styles is either a known Home Assistant variable (including `--error-color` and `--warning-color`) or a `--vtherm-*` variable declared in `appearance.ts`.
- User-facing strings live in `frontend/src/shell-translations.ts` (for shell components like `VThermThermostatList`) and `scripts/widget-texts.ts` → generated `frontend/src/native/catalogs/core.ts` (for `core` plugin widgets), all complete in English, French, and German.

## Goals / Non-Goals

**Goals:**
- Define one pure, typed alert evaluator (`frontend/src/thermostat-alerts.ts`) consumed by `VThermThermostatList`, `AlertsWidget`, and `SummaryWidget` so all three views agree on when a thermostat is in alert, why, and at what severity.
- Make thermostats in safety mode or with active alerts immediately recognizable on **Thermostats** tab tiles via a split-severity border (`error` vs `warning`), full opacity when `off`, and an explicit per-alert icon + translated label list.
- Synchronize `core.widget.alerts` and `core.widget.summary` with the shared alert evaluator, including heating and cooling failure alerts from `heating_failure_detection_manager`.
- Preserve full theme/appearance compatibility (`vtherm` and `home-assistant`, light and dark), accessibility (never color-only), and narrow-screen (360 px) layout without horizontal overflow.

**Non-Goals:**
- Adding a separate alert banner or filter bar to the **Thermostats** tab (the overview already provides `core.widget.summary` with direct links to each thermostat in alert).
- Modifying Versatile Thermostat backend schemas, WebSocket commands, or `@vtherm/dashboard-sdk` public exports.
- Re-introducing the removed `core_heating_failure` configuration tab or feature widget (owned by the external `vtherm_heating_failure_detection` plugin, which publishes `heating_failure_detection_manager`).
- Promoting informational `specific_states.messages` (`target_temp_*`, `hvac_off_manual`, `hvac_off_window_detection`, etc.) to tile or summary alerts; they remain informational lines in `core.widget.alerts`.

## Decisions

### 1. Shared pure alert module at `frontend/src/thermostat-alerts.ts`

Create a pure module exporting:
- `AlertSeverity = "error" | "warning"`
- `ThermostatAlertCode = "safety_detected" | "heating_failure" | "cooling_failure" | "underlying_unavailable" | "overpowering_detected" | "not_ready" | "inhibition"`
- `ActiveThermostatAlert = { code, severity, icon }`
- `ThermostatAlertSummary = { items, severity, unavailableEquipment, notInitializedEquipment, inhibitionTooltip }`
- `thermostatAlertsOf(state: HassState | undefined): ThermostatAlertSummary | undefined`

Extraction rules (returning `undefined` when state is missing/unavailable or no active alert exists):
1. Critical (`severity: "error"`), evaluated first so critical alerts always lead the list:
   - `safety_detected` (`mdi:shield-alert`): `messages` includes `"safety_detected"` OR `safety_manager.safety_state === "on"`.
   - `heating_failure` (`mdi:radiator-off`): `heating_failure_detection_manager.heating_failure_state === "on"`.
   - `cooling_failure` (`mdi:snowflake-off`): `heating_failure_detection_manager.cooling_failure_state === "on"`.
   - `underlying_unavailable` (`mdi:power-plug-off`): `messages` includes `"underlying_unavailable"` OR `unavailable_underlying_entities.length > 0`.
2. Warning (`severity: "warning"`):
   - `overpowering_detected` (`mdi:flash-alert`): `messages` includes `"overpowering_detected"`.
   - `not_ready` (`mdi:progress-alert`): `messages` includes `"not_initialized"` OR `is_ready === false`.
   - `inhibition` (`mdi:hand-back-left-off`): `specific_states.inhibition?.inhibited === true`.

Overall `severity` is `"error"` if any item has `"error"`, otherwise `"warning"`.

- **Rationale**: Keeps all attribute-reading logic for VTherm alerts in a single place with zero circular dependencies (shell and `core` plugin both import from `frontend/src/thermostat-alerts.ts`, bundled into one shared chunk by Vite). Deduplicates safety mode, unavailable equipment, and not-ready states automatically, and matches icons (`mdi:radiator-off`, `mdi:snowflake-off`) used by `vtherm_heating_failure_detection`.
- **Alternatives considered**:
  - Importing `alertOf` from `frontend/src/native/widgets/home.ts` into `thermostat-list.ts`: rejected because shell components should not depend on `native/widgets/` plugin internals.
  - Duplicating attribute parsing in `thermostat-list.ts`, `core.ts`, and `home.ts`: rejected because drift between those three files is the root cause of issue #60.

### 2. Split-severity tile styling via `appearance.ts` tokens

Define six semantic alert tokens in `frontend/src/components/appearance.ts` for both `:host([appearance="vtherm"])` (with `@supports not (background-color: color-mix(...))` fallback) and `:host([appearance="home-assistant"])`:
- `--vtherm-alert-error-border`, `--vtherm-alert-error-surface`, `--vtherm-alert-error-ink` (derived from `--error-color`, mixed with `--card-background-color` / `--primary-text-color` for subtle badge surfaces and accessible contrast in light and dark themes).
- `--vtherm-alert-warning-border`, `--vtherm-alert-warning-surface`, `--vtherm-alert-warning-ink` (derived from `--warning-color` in the same way).

In `frontend/src/components/thermostat-list.ts`:
- `TileState` includes `readonly alerts: ThermostatAlertSummary | undefined`.
- `card()` adds `alert-error` or `alert-warning` when `state?.alerts !== undefined`.
- `.tile-card.alert-error` / `.tile-card.alert-warning` apply a visible full border (`2px solid` on left/right/bottom and `3px solid` on top using `--vtherm-alert-*-border`, overriding the default/mode border on both `ha-card` and fallback `div.tile-card`).
- Hover (`a.tile:hover .tile-card`) preserves the alert border color instead of replacing it with `--primary-color` when `alert-error` or `alert-warning` is active.
- `.tile-card.action-off` applies `opacity: 0.82` only when no alert is active (`:not(.alert-error):not(.alert-warning)`), ensuring a thermostat switched off by safety mode remains vivid and obvious.
- Render a compact `ul.tile-alerts` container inside the tile when `state.alerts` is present (`aria-label` from shell translations), with one `li.tile-alert.severity-{error|warning}` item per active alert containing `renderIcon(item.icon)` and its translated text (`shell.thermostats.alert.<code>`), styled as wrapped pill/row badges (`flex-wrap: wrap`, `overflow-wrap: anywhere`) so 360 px mobile tiles never overflow horizontally.
- **Rationale**: Satisfies both immediate visual salience (full colored border + un-dimmed card) and accessibility (icon + explicit text for every alert, `role="alert"` / `aria-label`, contrast-safe tokens in light/dark themes and both appearances), while complying strictly with `frontend/test/theme.test.ts`.
- **Alternatives considered**:
  - Overriding only the 3 px top border: rejected because a 3 px top bar in red/amber can be confused with the orange `heat` mode bar and is less visible than a full border framing the tile.
  - Using hardcoded red/amber hex colors inside `thermostat-list.ts`: rejected because it violates `theme.test.ts` and ignores Home Assistant theme customizations.

### 3. Synchronizing `AlertsWidget` (`core.widget.alerts`) and `SummaryWidget` (`core.widget.summary`)

- **`AlertsWidget` (`frontend/src/native/widgets/core.ts`)**:
  - Continues rendering all `specific_states.messages` (preserving informational messages like `target_temp_window_eco`, `hvac_off_window_detection`, and unknown future codes verbatim).
  - Assigns `tone = "error"` to critical codes (`safety_detected`, `underlying_unavailable`, `hvac_off_safety_detection`, `heating_failure`, `cooling_failure`) and `tone = "warning"` to warning codes (`overpowering_detected`, `not_initialized`, `not_ready`, `inhibition`, `hvac_off_inhibition`), leaving informational messages as `tone = "normal"`.
  - Appends alerts detected by `thermostatAlertsOf(climate)` that are not already represented by a `messages` entry:
    - `safety_detected` when `safety_manager.safety_state === "on"` without `"safety_detected"` in `messages`
    - `heating_failure` and `cooling_failure` from `heating_failure_detection_manager` (with icons `mdi:radiator-off` and `mdi:snowflake-off`, translated via `widget.alerts.heating_failure` / `widget.alerts.cooling_failure`)
    - `not_ready` (when `is_ready === false` and `"not_initialized"` not in `messages`), `underlying_unavailable` (when `unavailable_underlying_entities` is non-empty and `"underlying_unavailable"` not in `messages`), and `inhibition` (with existing tooltip details).
  - Keeps the room/outdoor measure age rows and `"No alert"` empty state when the combined list is empty.
- **`SummaryWidget` (`frontend/src/native/widgets/core_overview.ts`) & `home.ts`**:
  - `alertOf(state)` in `home.ts` delegates to `thermostatAlertsOf(state)` (keeping exported compatibility or adapting its return type cleanly for `SummaryWidget`).
  - `SummaryWidget` maps each `ActiveThermostatAlert.code` to its translated label from `core`'s catalog and applies the alert's maximum severity (`error` vs `warning`) to the alert icon color (`--error-color` vs `--warning-color`).
  - **Rationale**: Guarantees 1-to-1 parity between Global Summary, Thermostat Tiles, and Thermostat Alerts widgets with a single source of truth.

### 4. Translation keys

- **Shell (`frontend/src/shell-translations.ts`)**: add EN/FR/DE keys for tile alert list label and all 7 `ThermostatAlertCode` values (`shell.thermostats.alert.list`, `shell.thermostats.alert.safety_detected`, `shell.thermostats.alert.heating_failure`, `shell.thermostats.alert.cooling_failure`, `shell.thermostats.alert.underlying_unavailable`, `shell.thermostats.alert.overpowering_detected`, `shell.thermostats.alert.not_ready`, `shell.thermostats.alert.inhibition`), verified by `frontend/test/shell-translations.test.ts`.
- **Core plugin (`scripts/widget-texts.ts` → `npm run catalogs:generate` → `frontend/src/native/catalogs/core.ts`)**: add EN/FR/DE keys `widget.alerts.heating_failure` and `widget.alerts.cooling_failure` (keeping `widget.summary.heating_failure` and `widget.summary.cooling_failure` intact).

## Risks / Trade-offs

- **[Risk] `ha-card` border styling specificity in Home Assistant themes** → Home Assistant's `ha-card` draws its border with standard CSS border rules, and `frontend/test/theme.test.ts` restricts CSS custom properties to known HA tokens plus `--vtherm-*` variables declared in `appearance.ts`. **Mitigation**: Style `.tile-card.alert-error` and `.tile-card.alert-warning` directly with standard CSS `border-color` / `border-width` / `border-style` properties (matching how `.tile-card.mode-*` and `a.tile:hover .tile-card` already style `ha-card`), keep `div.tile-card` fallback rules aligned, and declare only `--vtherm-alert-*` custom properties in `appearance.ts`.
- **[Risk] Visual clutter on tiles with many simultaneous alerts** → A thermostat with 3–4 simultaneous alerts could make its tile slightly taller than adjacent tiles. **Mitigation**: Use compact inline badge/row chips with `flex-wrap: wrap`, tight vertical spacing, and `height: 100%` grid stretching (already used by `ul.tiles`) so grid rows stay aligned cleanly without horizontal overflow.
- **[Risk] Existing unit test expectations on alert tones in `AlertsWidget`** → `overpowering_detected` remains `tone: "warning"` (unchanged), while critical alerts (`safety_detected`, `heating_failure`, `cooling_failure`, `underlying_unavailable`) use `tone: "error"`. **Mitigation**: Verify all existing tests in `frontend/test/native-widgets.test.ts` and `frontend/test/global-widgets.test.ts` and add explicit assertions for error vs warning tones.
