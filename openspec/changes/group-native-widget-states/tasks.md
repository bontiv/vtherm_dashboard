# Tasks

## 1. Contribution identity and placement

- [x] 1.1 Expose the minimum typed, read-only resolved placement lineage needed for presentation, retaining native IDs and existing visibility, removal, replacement, warning and missing-target semantics; extend `packages/sdk/test/placement.test.ts` to verify hidden slots, replacement chains and removals.
- [x] 1.2 Implement and test a native presentation model that maps fragments to their owning contributions and primary cards, places third-party `before`/`after` cards at the correct card edge, and renders replacements independently; cover both shared cards, hidden targets, empty groups and chained replacements in focused frontend tests.
- [x] 1.3 Update `docs/plugins/hooks-and-placement.md` and `docs/plugins/native-plugins.md` with the unchanged contribution format, retained targets and visual-order exception; verify examples and descriptions agree with the placement tests.

## 2. Shared cards and global states

- [x] 2.1 Render one vertically ordered, one-column native status card in the existing responsive grid, preserving individual visibility, `ha-card` fallback and third-party cards; test empty groups, long content, keyboard order, 360 px and wide-screen layouts.
- [x] 2.2 Move global central mode, global presence and boiler state into separate rows; preserve unavailable and unknown states, boiler readiness, activation delay, requester links and thresholds without an extra boiler control; cover enabled, disabled and unavailable cases in `frontend/test/global-widgets.test.ts`.
- [x] 2.3 Update `docs/user/dashboard.md` and `docs/plugins/native-plugins.md` for the global grouped card and remaining boiler details; verify the documented global layout against the focused tests.

## 3. Thermostat state rows

- [x] 3.1 Add thermostat-specific presence from the configured thermostat's presence manager and distinguish present, absent, unknown, unavailable and disabled; test local presence independently of the global sensor and ensure a stale binary sensor cannot turn unknown into absent.
- [x] 3.2 Move indoor and outdoor measurement ages into the shared card, preserving relative updates, full-date tooltips, inherited safety-delay warnings and all remaining alert information; test stale, recent, missing-date and unknown-delay cases.
- [x] 3.3 Move load shedding, motion, window, safety, lock and thermostat boiler demand to independently visible rows; retain window detection, bypass and effect, motion activity and imposed safety share; test active, inactive, unavailable, disabled and inherited configurations.
- [x] 3.4 Add applied central mode, sleep, manual override, inhibition, fan mode and HVAC ventilation action to the status card; test known inactive, active and absent values, unavailable climate and the intentional ventilation-action overlap.
- [x] 3.5 Update native English, French and German translation catalogs and `docs/user/dashboard.md` for the thermostat status rows and remaining details; verify catalog generation and the user documentation against rendered states.

## 4. Mode and action consolidation

- [x] 4.1 Combine HVAC mode, action and reasons with preset, timed preset, requested TPI power and available ON/OFF durations; preserve per-contribution visibility and ownership, preset resumption details, unavailable values and the absence of controls, with focused tests in the existing native widget suites.
- [x] 4.2 Update `docs/user/dashboard.md` and `docs/plugins/native-plugins.md` for the consolidated card, its conditions and read-only behavior; verify the documented values and omissions against the tests.

## 5. Integrated verification

- [x] 5.1 Run the targeted SDK placement and frontend widget suites together, including third-party replacement/removal and original detail regressions; resolve failures introduced by the change.
- [x] 5.2 Verify long state lists on narrow and wide layouts, light and dark themes, keyboard and screen-reader labels, language changes and unrelated entity updates; record the checks and outcomes.
- [x] 5.3 Run the relevant TypeScript, catalog and documentation checks (`npm run typecheck`, `npm run check:catalogs`, `npm run check:docs`) and report any pre-existing blockers separately.

## 6. Requested presentation refinements

- [x] 6.1 Render global status rows with an icon, title and value; make the central-mode row a select backed by the Home Assistant entity options and `select.select_option`, with explicit service-error handling.
- [x] 6.2 Keep only the boiler on/off state in global Status and move readiness, activation delay, the active-equipment gauge and requester list to an autonomous widget while preserving contribution placement and detail behavior.
- [x] 6.3 Move the applied central mode and current fan mode into thermostat Mode and action; format both measurement ages as icon/title/value rows; omit unknown values only from thermostat Status and keep unavailable values distinct.
- [x] 6.4 Fix the window rows: fall back to the window entity when its manager has no sensor value, use a window icon and the title “Temperature” for automatic temperature detection, and display the effective configured `window_action` instead of a transient “None” effect.
- [x] 6.5 Update native translations and user/plugin documentation, then verify selectors, boiler details, window actions and status omissions with focused tests and repository checks.
