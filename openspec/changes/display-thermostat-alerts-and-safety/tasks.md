# Tasks

## 1. Shared Thermostat Alert Evaluation

- [ ] 1.1 Create `frontend/src/thermostat-alerts.ts` implementing `thermostatAlertsOf` with split severity (`error` for `safety_detected` / `safety_manager.safety_state === "on"`, `heating_failure`, `cooling_failure`, and `underlying_unavailable` / non-empty `unavailable_underlying_entities`; `warning` for `overpowering_detected`, `not_ready` / `not_initialized` / `is_ready === false`, and `inhibition.inhibited === true`), automatic deduplication, critical-first ordering, and exclusion of informational messages; add focused unit tests in `frontend/test/thermostat-alerts.test.ts` and verify with `npx vitest run frontend/test/thermostat-alerts.test.ts`.

## 2. Thermostat Tiles Alert and Safety Display

- [ ] 2.1 Add `--vtherm-alert-error-border`, `--vtherm-alert-error-surface`, `--vtherm-alert-error-ink`, `--vtherm-alert-warning-border`, `--vtherm-alert-warning-surface`, and `--vtherm-alert-warning-ink` tokens in `frontend/src/components/appearance.ts` for both `vtherm` (with `@supports not` fallback) and `home-assistant` appearances, and verify theme compliance with `npx vitest run frontend/test/theme.test.ts`.
- [ ] 2.2 Add complete English, French, and German tile alert translations (`shell.thermostats.alert.list` and one key per `ThermostatAlertCode`) in `frontend/src/shell-translations.ts`, and verify with `npx vitest run frontend/test/shell-translations.test.ts`.
- [ ] 2.3 Update `frontend/src/components/thermostat-list.ts` (`tileState`, `card`, `renderState`, and styles) to read `thermostatAlertsOf`, apply `alert-error` / `alert-warning` severity borders on both `ha-card` and fallback cards (keeping alert border color on hover and cancelling muted `off` opacity while in alert), and render an accessible, responsive list of active alerts with icons and translated labels; add focused tests in `frontend/test/thermostat-list.test.ts` covering safety mode (including while `off`), heating/cooling failure, unavailable equipment, warning-only alerts, mixed severities, informational messages ignored, and mobile wrapping, then verify with `npx vitest run frontend/test/thermostat-list.test.ts`.
- [ ] 2.4 Update `docs/user/dashboard.md` (**The list of the thermostats** and **Thermostat tile states**) to document alert and safety highlighting on thermostat tiles, and verify with `npm run check:docs && npm run check:completeness`.

## 3. Synchronized Overview Widgets (`core.widget.alerts` and `core.widget.summary`)

- [ ] 3.1 Add English, French, and German keys `widget.alerts.heating_failure` and `widget.alerts.cooling_failure` to `scripts/widget-texts.ts`, regenerate `frontend/src/native/catalogs/core.ts` via `npm run catalogs:generate`, and verify with `npm run check:catalogs`.
- [ ] 3.2 Update `frontend/src/native/widgets/core.ts` (`AlertsWidget`) to consume `thermostatAlertsOf`, display heating failure (`mdi:radiator-off`) and cooling failure (`mdi:snowflake-off`) alerts with error tone, handle `safety_manager.safety_state === "on"` without duplicating `safety_detected`, and distinguish error vs warning vs normal tones; add focused tests in `frontend/test/native-widgets.test.ts` and verify with `npx vitest run frontend/test/native-widgets.test.ts`.
- [ ] 3.3 Update `frontend/src/native/widgets/home.ts` (`alertOf`) and `frontend/src/native/widgets/core_overview.ts` (`SummaryWidget`) to delegate to `thermostatAlertsOf` so all active alert conditions (including safety fallback, heating/cooling failure, unavailable equipment, load shedding, not ready, and plugin inhibition) are synchronized and rendered with severity-coded alert icons (`error` vs `warning`); add focused tests in `frontend/test/global-widgets.test.ts` and verify with `npx vitest run frontend/test/global-widgets.test.ts`.
- [ ] 3.4 Update `docs/user/dashboard.md` (**Alerts** in the thermostat overview and **Thermostats** in the Overview page) to reflect synchronized failure, safety, not-ready, and inhibition alerts, and verify with `npm run check:docs && npm run check:completeness`.

## 4. Integration Verification

- [ ] 4.1 Run the full frontend test suite, type checks, linter, catalog/doc checks, and production build (`npm test && npm run typecheck && npm run lint && npm run check:js && npm run check:catalogs && npm run check:docs && npm run check:completeness && npm run build`) and verify all checks pass and the updated bundle builds cleanly.
