# Proposal

## Why

When a Versatile Thermostat enters safety mode (for example when a room temperature sensor battery dies) or detects an active alert such as a heating or cooling failure, the thermostat tile in the **Thermostats** tab shows no visible alert or highlight — and a thermostat turned off by safety mode is even visually dimmed. In addition, the thermostat overview **Alerts** widget (`core.widget.alerts`) does not read heating or cooling failure alerts from `heating_failure_detection_manager`, causing it to display "No alert" while the global **Thermostats** summary widget (`core.widget.summary`) flags that same thermostat as in alert (GitHub issue #60).

## What Changes

- Introduce a single shared thermostat alert evaluation helper in the frontend so all three alert surfaces — thermostat tiles in the **Thermostats** tab (`vtherm-thermostat-list`), the thermostat overview **Alerts** widget (`core.widget.alerts`), and the global overview **Thermostats** summary widget (`core.widget.summary`) — derive active alerts from the same live `climate` entity attributes:
  - **Critical (error severity)**: safety mode (`safety_detected` message or `safety_manager.safety_state === "on"`), heating failure (`heating_failure_detection_manager.heating_failure_state === "on"`), cooling failure (`heating_failure_detection_manager.cooling_failure_state === "on"`), and unavailable underlying equipment (`underlying_unavailable` message or non-empty `unavailable_underlying_entities`).
  - **Warning (warning severity)**: load shedding (`overpowering_detected`), thermostat not ready (`not_initialized` or `is_ready === false`), and control withdrawn by a plugin (`inhibition.inhibited === true`).
  - Informational messages (such as `target_temp_window_eco`, `target_temp_activity_detected`, `hvac_off_manual`, etc.) stay exclusively in `core.widget.alerts` and do not mark a thermostat as in alert on its tile or in `core.widget.summary`.
- Upgrade thermostat tiles in `VThermThermostatList` (`frontend/src/components/thermostat-list.ts`) and appearance tokens (`frontend/src/components/appearance.ts`):
  - Display an explicit, visible list of active alerts (icon + translated label per alert, with severity tone) inside any tile whose thermostat has one or more active alerts, while keeping existing live name, room, type, temperatures, action, and preset details.
  - Emphasize tiles in alert with a prominent colored border reflecting the highest active severity (red / error border when any critical alert is active; amber / warning border when only warning alerts are active), and remove the muted `off` opacity dimming while an alert is active so the tile clearly invites the user to click it and inspect the thermostat overview.
  - Keep full accessibility (color is never the sole cue; each alert carries an icon, translated text, and alert role/announcement) and responsive layout (no horizontal overflow on 360 px mobile screens) across both `vtherm` and `home-assistant` appearances and light/dark themes.
- Synchronize `core.widget.alerts` (`frontend/src/native/widgets/core.ts`):
  - Display heating failure and cooling failure alerts from `heating_failure_detection_manager` (with error tone and distinct icons/labels), safety mode fallback from `safety_manager.safety_state === "on"`, and align severity tones (`error` for critical alerts, `warning` for warning alerts, `normal` for informational messages).
- Synchronize `core.widget.summary` (`frontend/src/native/widgets/core_overview.ts` and `frontend/src/native/widgets/home.ts`):
  - Reuse the shared alert evaluation so safety fallback, not-ready, and plugin inhibition alerts are reported alongside safety, heating/cooling failure, load shedding, and unavailable equipment, using severity-matched alert icons (`error` vs `warning`).
- Add complete English, French, and German translations for tile alert labels in `frontend/src/shell-translations.ts` and for `core.widget.alerts` failure labels in `scripts/widget-texts.ts` (regenerating `frontend/src/native/catalogs/core.ts`).
- Update user documentation (`docs/user/dashboard.md`) and add focused frontend unit tests covering tile alerts, severity borders, synchronized widget alerts, theme tokens, and translations.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: Thermostat tiles visibly highlight active alerts and safety mode with a severity-colored border (critical error vs warning), cancel muted `off` dimming while in alert, and render an explicit list of active alerts with icons and translated text while keeping color non-exclusive and mobile layout intact.
- `overview-widgets`: `core.widget.alerts` displays heating failure and cooling failure alerts (and safety state fallback) with error/warning severity distinction, and `core.widget.summary` shares the exact same active alert criteria so global overview, thermostat tiles, and thermostat overview alerts stay in sync.

## Impact

- Frontend: `frontend/src/components/thermostat-list.ts`, `frontend/src/components/appearance.ts`, `frontend/src/shell-translations.ts`, new shared alert helper module (e.g. `frontend/src/thermostat-alerts.ts`), `frontend/src/native/widgets/home.ts`, `frontend/src/native/widgets/core.ts`, `frontend/src/native/widgets/core_overview.ts`, `frontend/src/native/widgets/runtime.ts`, `frontend/src/native/catalogs/core.ts`.
- Scripts: `scripts/widget-texts.ts` (regenerated via `npm run catalogs:generate`).
- Tests: `frontend/test/thermostat-list.test.ts`, `frontend/test/native-widgets.test.ts`, `frontend/test/global-widgets.test.ts`, `frontend/test/theme.test.ts`, `frontend/test/shell-translations.test.ts`.
- Documentation: `docs/user/dashboard.md`.
- No backend Python API or `@vtherm/dashboard-sdk` breaking changes.
