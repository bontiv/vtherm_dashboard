# Changelog
All notable changes of the dashboard and of the SDK `@vtherm/dashboard-sdk`, which share one version. The format follows
[Keep a Changelog](https://keepachangelog.com/) and the versions follow [Semantic Versioning](https://semver.org/).

Each version has a section **For plugin authors**: the changes of the contract of the UI plugins (the SDK, the hooks, the placements, the
WebSocket command that lists the UI plugins) and what to change in a UI plugin to follow them. See
[Developing a UI plugin](docs/plugins/plugin-development.md#10-a-new-major-version-of-the-dashboard).

## [Unreleased]

## [0.6.0]
This release is compatible with Versatile Thermostat 13.x and 14.x. The compatibility tests run against VTherm 13.0.2 and
14.0.0-beta1.

### Changed
- Thermostat configurations are editable with Versatile Thermostat `>=13.0,<15.0`, including 14.x and its pre-releases. Earlier
  versions and 15.x or later remain read-only (#85).
- The central boiler widgets distinguish VTherm 14's boiler demand from observed equipment activity, while retaining the VTherm 13
  fallback. Explicitly unknown HVAC actions are shown as unknown instead of being mistaken for idle (#85).
- The manifest of the integration declares the category `climate.thermostats_heating`, which the HACS action of CI asked for
  (issue #81, PR #82).

### For contributors
- CI tests the real VTherm integration against 13.0.2 and 14.0.0-beta1 (#85).
- The `typescript-eslint` update and a `typedoc` override use a patched `minimatch` version (issue #83, PR #84).
- Kiro Reviewer skips pull requests whose diff exceeds 200,000 characters (#79).

### For plugin authors
- Nothing changes for plugins.

## [0.5.2]
The stable release of 0.5: compatibility with Versatile Thermostat 13.xx, with the core features that Versatile Thermostat 13 removed
replaced by plugins, animated thermostat tiles, synchronized thermostat alerts and compact native cards. It contains everything of
0.5.0-beta1, 0.5.1-beta1 and 0.5.2-beta1.

### Changed
- **BREAKING**: Configuration editing now targets Versatile Thermostat `>=13.0,<14.0` (V13.xx, configuration version `2.6`) instead of
  `>=10.6.6,<13.0`. Configurations of Versatile Thermostat 10.x, 11.x, and 12.x become read-only in this dashboard line (use
  `vtherm_dashboard` 0.4.x to keep editing them), while Versatile Thermostat 13.xx (including pre-releases) is editable.
- **BREAKING**: Core features removed from Versatile Thermostat 13 are no longer built into the dashboard and are replaced by dedicated
  plugins:
  - Remove the native UI plugin `core_auto_start_stop` (its configuration tab `core_auto_start_stop.tab.main`, overview widget
    `core_auto_start_stop.widget.auto_start_stop`, and config-flow step `auto_start_stop`). Install `jmcollin78/vtherm_auto_start_stop`
    instead; the HVAC reason icons and texts (`hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, `hvac_dry_auto_start_stop`)
    remain supported by `core.widget.mode` and `core.widget.alerts`.
  - Remove the native UI plugin `core_heating_failure` (its thermostat and central configuration tabs
    `core_heating_failure.tab.main` and `core_heating_failure.general.main`, overview widget `core_heating_failure.widget.failure`,
    deprecation notice, and config-flow step `heating_failure_detection`). Install `jmcollin78/vtherm_heating_failure_detection`
    instead; active heating and cooling failure alerts from `heating_failure_detection_manager` remain supported by
    `core.widget.summary`, and `"failure"` remains exported in `DIAGRAM_IDS` of `@vtherm/dashboard-sdk`.
  - Remove the `auto_fan_mode` field from the **Underlyings** section of a climate thermostat (`core.tab.type`). Install
    `jmcollin78/vtherm_auto_fan_extended` instead.
  - Remove the obsolete deprecation notice for the `"Follow underlying temp change"` switch from the **Underlyings** section of a
    climate thermostat (`core.tab.type`), replaced by `jmcollin78/vtherm_climate_replication`.
- Thermostat tiles now animate their HVAC and status changes, with a subtle ambient visual effect for the current heating or cooling
  state and smoother transitions between states.
- Thermostat alerts are highlighted consistently across the overview widgets and the thermostat list, and selecting or inspecting
  an alert keeps the corresponding thermostat and widget synchronized.
- Group native status and thermostat mode information into compact cards, add thermostat-specific presence, and allow administrators to
  change the central mode from the dashboard. Boiler details remain available in a separate widget.

### Fixed
- The **Equipment** widget of a thermostat over a switch no longer shows "Expected active, off" while its switches are off during the
  OFF part of a cycle, or once the room reached its setpoint and the cycle says "ON 0 s" (issue #64). Versatile Thermostat does not
  publish whether the ON part of the cycle runs, so the warning is kept only for the thermostats over a climate and over a valve.
- The dashboard no longer stays on "The plugins could not be loaded: Connection lost" after the tab comes back from the background
  (issue #66). It says that it is reconnecting to Home Assistant, loads the plugins again when the connection is ready and Home
  Assistant runs, and shows a **Retry** button when the load fails.
- The titles of the grouped native cards ("Status", "Mode and action") follow the language of the user again (issue #76). They were
  always shown in English because they were resolved with the redraw counter of the language instead of the language of Home
  Assistant.

### For contributors
- The HACS action in CI runs every check, including `brands` (PR #69).
- `external-refs.txt` targets Versatile Thermostat `13.0.0-alpha1`, and `frontend/test/diagrams.test.ts` exempts the legacy SDK
  `failure` diagram from checking `feature_heating_failure_detection_manager.py` in Versatile Thermostat 13.
- The Python tests install `pytest-homeassistant[bluetooth]`: the extra pins `habluetooth` to the version of Home Assistant, which a new
  major release of `habluetooth` broke in every test. Reinstall `requirements-dev.txt`.

### For plugin authors
- The native plugin `core_auto_start_stop` and its contributions (`core_auto_start_stop.tab.main` and
  `core_auto_start_stop.widget.auto_start_stop`) have been removed. Plugins placing relative to them should target another anchor such
  as `core_presence.tab.main`, `core_power.widget.overpowering`, or `core_lock.widget.lock` (the loader's `on_missing` fallback
  continues to place unanchored items).
- The native plugin `core_heating_failure` and its contributions (`core_heating_failure.tab.main`,
  `core_heating_failure.general.main`, and `core_heating_failure.widget.failure`) have been removed. Plugins placing relative to them
  should target another anchor such as `core_humidity.tab.main` or `core_lock.widget.lock`.
- `PlacementEngine.widgetLineage` and `PlacementLineage` expose resolved widget placement lineage. Grouped native widget fragments use
  a `presentation` property; existing contribution identifiers and placement declarations remain supported.

## [0.4.0]
The widgets get real rows, the settings of each underlying device get their own card, and the **Algorithm** field offers the
algorithms of the plugins.

### Changed
- The grid of the widgets is cut into rows of 120 px, and each widget spans the rows of its size (issue #18). A widget that shows a
  single state, such as **Lock**, is 120 px high instead of stretching to the height of a chart beside it, and the widgets of one row
  that follow a widget of two rows stack beside it. A card whose content is higher still grows, and nothing is cut.
- The settings that Versatile Thermostat keeps per underlying device are in one card per device (#34): the opening and closing
  entities and the minimum and maximum openings of a valve, over a climate with valve regulation and over a valve, and the entity of the
  synchronization of the temperature. The openings are numbers in % instead of values separated by commas, and the entities no longer
  have to be given in the order of the devices. A saved entity list with an empty position is refused on its field.
- Each valve card shows the curve of its own valve, drawn as a step line that shows the effect of the regulation threshold. The
  regulation threshold is also shown, in %, among the settings shared by the valves of the valve regulation.
- The **Temperature** widget no longer shows the line "Requested → applied" (issue #42): its gauge already marks the setpoint that
  applies, and the **Alerts** widget says which feature changed it.
- Every gauge of the dashboard has the same drawing in every tab: it no longer switches to the gauge of Home Assistant once a Gauge card
  has been opened, where its value was written twice. The value is written once, under the arc, and the setpoint or the threshold is
  marked by an arrow on the arc, as on the gauges of Home Assistant, instead of a line across it.

### Fixed
- The **Algorithm** field of the native tabs offers the algorithms that thermostat plugins register, such as `smartpi`, after TPI
  (issue #61). It only offered TPI, so a thermostat could not be switched to such an algorithm from the dashboard. The field reads the
  forms of Versatile Thermostat from the new command `vtherm_dashboard/get_config_schemas`, which adjusts them to the installation; with
  an older backend, it offers TPI and the current algorithm, as before.
- The help of the **Algorithm** field no longer shows `{plugins_link}`, and the description of the **Humidity** tab no longer shows
  `{humidity_detected}` (#35). These texts of Versatile Thermostat have a parameter that only its config flow fills: the field keeps its
  hint, which already says that other algorithms come as plugins, and the tab has its own description, while the detected sensor stays
  suggested under the sensor field.
- The on and off commands of a thermostat over a switch can take an attribute (issue #45): the field lost the focus as soon as the `:`
  between the attribute and the value was typed. The action is chosen among the actions of the domain of the underlying, the common
  actions (HVAC mode, preset, temperature, option of a select) offer the values of the device, and the other actions have one field for
  the attribute and one for the value. The stored format does not change.
- The services of the central boiler are saved with the domain of their action, as Versatile Thermostat requires, instead of being
  refused, and use the same controls for the domain of their entity. An entity chosen before its action is kept.

### For contributors
- The description of the forms of Versatile Thermostat moved from `shared/vtherm-config-schemas.json` to
  `custom_components/vtherm_dashboard/vtherm-config-schemas.json`, so that the release archive ships it with the backend. A value of
  the forms that depends on the installation is set by a filter of `schema_filters.py`: see
  [Driving the config flow](docs/contributing/config-flow-driver.md#values-of-the-forms-that-depend-on-the-installation).
- The generator of the catalogs of the native plugins no longer takes a text of Versatile Thermostat that has a parameter: an optional
  one is left out, and a required one fails the generation until `scripts/native-texts.ts` gives a text of the dashboard.
- The CI also runs on a push to a branch `release/**`, and a push to `master` runs only `python` and `frontend`. A release commits on
  `release/<version>`, waits for its CI, then fast-forwards `master` and tags the same commit: the checks that the rules of `master` and
  of the tags require are already on it, without a pull request.

### For plugin authors
- `size.rows` is now a number of rows of 120 px of the grid, no longer a minimal height in units of 140 px: `rows: 2` gives a card of
  256 px instead of at least 296 px, `rows: 3` 392 px, and a widget without `size` takes one row, at least 120 px high. A card still
  grows when its content is higher. The types, the allowed values and the validation of `size` do not change, so no plugin needs to
  change; check the look of a widget that relied on the former minimal height.
- A widget that draws a chart should declare `rows: 2` or more, and a widget of a single state or value one row. See
  [Size and grid](docs/plugins/hooks-and-placement.md#size-and-grid).
- `vtherm-gauge` never renders `ha-gauge` any more: it always draws its own arc, and its marker is an arrow (`svg .marker`, a `path`)
  instead of a `line`.

## [0.3.1]
A patch release: the configurations stay editable with Versatile Thermostat 12, and the dashboard and the manifest agree on the version
of `vtherm_api` they require.

### Changed

- The configurations are editable for Versatile Thermostat `>=10.6.6,<13.0` instead of `>=10.6.6,<12.0`: the whole 12.x line is now the
  verified one, so an installation of `12.0.0-beta2` is no longer read-only. Only the numeric release of the installed version is
  compared, so a pre-release counts as its release and `13.0.0-beta1` stays read-only until the ceiling is raised.
- `MIN_VTHERM_API_VERSION` is `0.13.1`, as the requirement of `manifest.json`, instead of `0.11.0`. The manifest has required
  `vtherm_api>=0.13.1` since 0.2.0 without the check following it, so an installation cannot see a new restart issue. A test now
  compares the two declarations so that they cannot drift again.

### For contributors
- `README.md` exists in English, in French (`README.fr.md`) and in German (`README.de.md`), with screenshots and the buttons that open
  the installation in the Marketplace or in HACS.
- A pull request can be reviewed on demand: a comment `/kiro-review` from an owner or a collaborator runs the Kiro reviewer, which the
  workflow `.github/workflows/kiro-review.yml` starts.

### For plugin authors
- Nothing changes for plugins.

## [0.3.0]
The stable release of 0.3: the list of the thermostats by floor, the Auto TPI learning commands, the deprecation notices and a reload after an update. It contains everything of 0.3.0-beta1.

### Added
- The **Auto TPI learning** widget starts and stops the learning with a button, as the Equinox card and the Auto TPI learning card do
  (issue #32). A stopped learning resumes by default; the switch **Reset the learning data** erases the learned data, after a
  confirmation. A refused call shows its message in the widget. It is the only native widget that changes something.
- The list of the thermostats can be ordered **By floor**, which is now its default order: a heading per floor of Home Assistant, from
  the top floor down, and inside a floor the thermostats ordered by room, each tile showing its room (issue #14). **By area** and
  **By name** stay available, and a choice already saved in the browser is kept.
- After an update, the dashboard offers to reload the page (issue #25). When the version installed on the server differs from the
  version that runs in the page, when the dashboard opens or once Home Assistant runs again after a restart, Home Assistant shows a
  message with the installed version and a **Reload** button. The message stays until it is closed, is shown once per version, and
  the dashboard never reloads the page by itself. It replaces the warning that was only written in the browser console.
- The features of Versatile Thermostat that plugins replace are marked as deprecated (issue #27): the sections **Auto start and
  stop** and **Heating failure detection** show a warning in the card of their switch, whether the feature is on or off, and the
  section **Underlyings** of a climate thermostat warns about the switch "Follow underlying temp change". The warning says that the
  feature will be removed in 2027, and its link opens the page of the replacing plugin in the **VT add-ons** catalog. The features
  can still be turned on, changed and saved.

### Changed
- The list by area and the thermostat selector of the menu order the floors from the top floor down, as the list by floor does.
- The curves of the **Energy** and **Power asked of the boiler** widgets are drawn as steps instead of lines: each value holds until the
  next sample, as the mean power of the cycle and the power asked of the boiler change at once, not gradually (issue #26). The outdoor
  temperature keeps its line.
- The left menu is drawn with the list of the Home Assistant sidebar (`ha-list-base` and `ha-list-item-button`) on Home Assistant
  2026.6 and later, and with plain links before. Home Assistant 2026.11 removed `ha-md-list-item`, which the menu used before, so
  the menu always fell back to its links there. Long titles wrap instead of being cut, and the arrow keys move between the entries
  of a section.
- On Home Assistant 2026.11, a page opened directly no longer waits up to 10 seconds for `ha-md-list-item` before drawing the
  components of Home Assistant.

### Fixed
- In the menu of a configuration, the sections of the features that are off line up with the other entries instead of being indented.
  They stay greyed out, with the status `Off` or `Central (off)` (issue #20).
- The open window detection with the central configuration works again (issue #19). Turning a feature on and saving now stores the
  values that its section shows: before, the central window was saved without its thresholds, so Versatile Thermostat treated it as
  off and refused any later save of its section with "This section does not apply to this thermostat". Saving the section now
  repairs such a configuration. A thermostat that uses the central window settings without a sensor of its own uses the temperature
  drop: it no longer shows `1 missing` for a sensor, and it warns when the central configuration lacks what the detection needs.
- A save whose connection to Home Assistant drops no longer shows "The configuration could not be saved: [object Object]" (issue #37).
  The dashboard says that the result is unknown and offers **Read the configuration again**, which keeps only the changes that were
  not saved. A save that is written but cannot be read again afterwards is reported as saved, with the same action. The Save button
  never stays in its saving state, and the dashboard waits two minutes at most for an answer. Every error message is readable text.

### For contributors
- The text of a GitHub Release starts with the section of its version in `CHANGELOG.md`, followed by the notes that GitHub generates
  (the merged pull requests with their authors, and the new contributors). A tag whose version has no section in the changelog is
  refused before anything is built.
- `CONTRIBUTING.md` explains how to contribute, and says that the project is in sustained development in `0.x`, where a change can be declined.
- The completed OpenSpec change of the Release text is archived.

### For plugin authors
- `HA_CONTROLS` and `MOCKED_HA_CONTROLS` no longer list `ha-md-list-item`, which Home Assistant 2026.11 removed, and list
  `ha-list-base` and `ha-list-item-button`. `ensureHaControls` does not wait for these two, which Home Assistant defines since
  2026.6. **Breaking** for a plugin that reads `defined["ha-md-list-item"]` from `haControlsStatus()` or `ensureHaControls()`: the
  key is gone from the `HaControl` type; check `customElements.get("ha-md-list-item")` instead if it still needs it.

## [0.3.0-beta1]
The first beta of 0.3.0: the list of the thermostats by floor, the Auto TPI learning commands, the deprecation notices and a reload after an update.
### Added
- The **Auto TPI learning** widget starts and stops the learning with a button, as the Equinox card and the Auto TPI learning card do
  (issue #32). A stopped learning resumes by default; the switch **Reset the learning data** erases the learned data, after a
  confirmation. A refused call shows its message in the widget. It is the only native widget that changes something.


- The list of the thermostats can be ordered **By floor**, which is now its default order: a heading per floor of Home Assistant, from
  the top floor down, and inside a floor the thermostats ordered by room, each tile showing its room (issue #14). **By area** and
  **By name** stay available, and a choice already saved in the browser is kept.
- After an update, the dashboard offers to reload the page (issue #25). When the version installed on the server differs from the
  version that runs in the page, when the dashboard opens or once Home Assistant runs again after a restart, Home Assistant shows a
  message with the installed version and a **Reload** button. The message stays until it is closed, is shown once per version, and
  the dashboard never reloads the page by itself. It replaces the warning that was only written in the browser console.
- The features of Versatile Thermostat that plugins replace are marked as deprecated (issue #27): the sections **Auto start and
  stop** and **Heating failure detection** show a warning in the card of their switch, whether the feature is on or off, and the
  section **Underlyings** of a climate thermostat warns about the switch "Follow underlying temp change". The warning says that the
  feature will be removed in 2027, and its link opens the page of the replacing plugin in the **VT add-ons** catalog. The features
  can still be turned on, changed and saved.

### Changed

- The list by area and the thermostat selector of the menu order the floors from the top floor down, as the list by floor does.

- The curves of the **Energy** and **Power asked of the boiler** widgets are drawn as steps instead of lines: each value holds until the
  next sample, as the mean power of the cycle and the power asked of the boiler change at once, not gradually (issue #26). The outdoor
  temperature keeps its line.
- The left menu is drawn with the list of the Home Assistant sidebar (`ha-list-base` and `ha-list-item-button`) on Home Assistant
  2026.6 and later, and with plain links before. Home Assistant 2026.11 removed `ha-md-list-item`, which the menu used before, so
  the menu always fell back to its links there. Long titles wrap instead of being cut, and the arrow keys move between the entries
  of a section.
- On Home Assistant 2026.11, a page opened directly no longer waits up to 10 seconds for `ha-md-list-item` before drawing the
  components of Home Assistant.

### Fixed

- In the menu of a configuration, the sections of the features that are off line up with the other entries instead of being indented.
  They stay greyed out, with the status `Off` or `Central (off)` (issue #20).
- The open window detection with the central configuration works again (issue #19). Turning a feature on and saving now stores the
  values that its section shows: before, the central window was saved without its thresholds, so Versatile Thermostat treated it as
  off and refused any later save of its section with "This section does not apply to this thermostat". Saving the section now
  repairs such a configuration. A thermostat that uses the central window settings without a sensor of its own uses the temperature
  drop: it no longer shows `1 missing` for a sensor, and it warns when the central configuration lacks what the detection needs.
- A save whose connection to Home Assistant drops no longer shows "The configuration could not be saved: [object Object]" (issue #37).
  The dashboard says that the result is unknown and offers **Read the configuration again**, which keeps only the changes that were
  not saved. A save that is written but cannot be read again afterwards is reported as saved, with the same action. The Save button
  never stays in its saving state, and the dashboard waits two minutes at most for an answer. Every error message is readable text.

### For plugin authors
- `HA_CONTROLS` and `MOCKED_HA_CONTROLS` no longer list `ha-md-list-item`, which Home Assistant 2026.11 removed, and list
  `ha-list-base` and `ha-list-item-button`. `ensureHaControls` does not wait for these two, which Home Assistant defines since
  2026.6. **Breaking** for a plugin that reads `defined["ha-md-list-item"]` from `haControlsStatus()` or `ensureHaControls()`: the
  key is gone from the `HaControl` type; check `customElements.get("ha-md-list-item")` instead if it still needs it.

## [0.2.1]

A patch release: the supported Versatile Thermostat range and the place of the appearance choice.

### Changed

- The appearance choice (**VTherm** or **Home Assistant**) moves from the top bar to the general configuration (issue #12).
- The configurations are editable for Versatile Thermostat `>=10.6.6,<12.0`, instead of the single major version `11`. Only the numeric release of the installed version is compared, so a pre-release such as `11.0.0.beta1` is no longer read-only (issue #13).
- `ws_get_thermostats` replaces `supported_vtherm_major` by `supported_vtherm_versions`, the range of the supported versions. Nothing in the dashboard read the old field.

### For contributors
- The GitHub workflows of a push run on `master` only, so a pull request no longer runs them twice. The completed OpenSpec changes are archived.

### For plugin authors
- Nothing changes for plugins.

## [0.2.0]
The first stable release, with the VTherm appearance.

### Added
- A VTherm palette of `--vtherm-*` custom properties, extracted from the HOLM Solar Optimizer card: a blue `#5f9df7`, a teal `#00b8a9` and an amber `#e0a63c` accent, mixed into `--card-background-color` so a light theme gets pale tints and a dark theme deep tints. It is the default appearance.
- An appearance control in the top bar, beside the configuration entry: **VTherm** and **Home Assistant**. The choice is kept in the browser and applied to the whole panel.
- A thermostat tile carries two facts on two visual channels: the background follows `hvac_action`, and the top border follows `hvac_mode` — orange heat, blue cool, green any other active mode, grey off. A thermostat set to heat that reached its setpoint keeps its orange border on a neutral card.
- Every overview widget block gets a 3 px top border tinted from a rotation of five pastel colors (blue, teal, amber, violet, pink), assigned by a stable hash of the contribution identifier, so a block keeps its tint when the placements change.

### Changed
- The VTherm appearance replaces the previous "theme-derived accents only" baseline of `minimum-ui-styling`, and the dashboard now inherits a recognizable color identity. The Home Assistant theme stays available and unchanged as a user choice.
- The embedded description follows Versatile Thermostat `11.0.0` and its configuration `2.5`: a thermostat written by `11.x` is editable
  again, and one written by `10.x` is now read-only. The TPI tab keeps only the heating time (`heater_heating_time`) and the continuous
  Kext (`auto_tpi_continuous_kext`) as the settings of Auto TPI: the learning type, the aggressiveness, the cooling time, the heating
  rate and the fine settings of the average (weight, alpha, decay, continuous Kext alpha) are gone with the forms that held them.
- A configuration is editable when its configuration major version and the major version of the installed Versatile Thermostat package
  (`11`) are the supported ones, whatever its minor version. An entry in `2.5` on Versatile Thermostat `11.x` is editable, and an entry
  of `2.5` on `10.x` is read-only. A package version that is absent or unreadable, or another major version, leaves the configuration
  read-only, with a message that says the installed version could not be verified. The reason `config_version_newer` is unchanged.
- `ws_get_thermostats` adds `supported_vtherm_major`. `supported_config_version` is now `[2, 5]` and names the configuration version
  that the embedded schema describes, which is not the editing rule.
- The setting insight of TPI follows the thresholds of Versatile Thermostat 11: they no longer read the slope of the room, and keep the
  heating stopped from the high threshold down to the low one (a hysteresis), so the replay of "What VT would do" can now stay off
  where it used to heat.
- The documentation separates three terms: a UI plugin (the unit registered with `register_ui_plugin` and loaded by the dashboard), a plugin
  package (the integration and project that ships it) and a VTherm add-on. See the terminology in the guide to developing a UI plugin.
- Only the widgets and the configuration tabs of the native plugins are limited to what the dashboard saves or shows. A widget of
  another plugin can call the services of Home Assistant and draw commands, and a configuration tab of another plugin can write its own
  data (for example the entities of its plugin) without going through the draft. The native widgets and tabs are checked by a test
  (`frontend/test/plugin-write-access.test.ts`).
- The requirement on `vtherm_api` is raised to `>=0.13.1`.

### For contributors
- `frontend/src/components/appearance.ts` is the only file of the frontend that may hold a color literal: every component reads a `--vtherm-*` property. The theme guard test enforces it.
- The five tints of the widget blocks were measured: their `-ink` variant reaches 4.10:1 to 9.36:1 on a white card and on a dark card, clear of the 3:1 required of a graphic mark.

### For plugin authors
- A widget (`global_widget`, `thermostat_widget`) can call `hass.callService` and draw commands, and a component of `general_config`
  or `thermostat_config` can write by itself, without the draft and without `save_config`. The dashboard does not stop them and does not
  count their writes in the draft: a tab that writes by itself shows its own state, its own error and its own undo. Nothing changes for
  a plugin that does not write.
- A widget keeps its rendering contract with the palette: the dashboard adds a top border and a tint to the card that hosts it and
  never depends on what the widget draws, so a widget that paints no color of its own reads correctly in both appearances.

## [0.1.0-beta4]
The fourth beta.

### Changed
- The tab **VT add-ons** opens on **Installed**, which is now the first entry of its menu, before **Catalog**.

### Fixed
- The add-ons pages work on Home Assistant 2026.11, where HACS is built into Home Assistant as the **Marketplace** and the commands
  `hacs/*` are unknown. The dashboard finds the Marketplace and installs, lists and follows the add-ons with its commands
  (`marketplace/*`), and keeps HACS on Home Assistant 2026.10 and older. The texts, the buttons ("Open in the Marketplace") and the links
  (`/marketplace/repository/<id>`) name the store that Home Assistant has. Without a store, the message names the Marketplace and links
  to its documentation instead of the installation of HACS (issue #1).
- With the Marketplace, the installation is off until the user accepted the warning of the Marketplace, and an add-on that is not in the
  Marketplace yet cannot be added until GitHub is connected there. The page says so and links to the Marketplace. A new integration with
  a config flow that the Marketplace loads at once is "To configure" without a restart.
- The warning banner of the add-ons pages has a single outline: the border and the padding are drawn only by the fallback without
  `ha-alert`, which draws its own.

### For contributors
- The Python tests run on Home Assistant 2026.11.0, pinned in `requirements-dev.txt`, with `pytest-homeassistant` (the test helpers of
  the core) instead of `pytest-homeassistant-custom-component`, which stops at 2026.10, as Versatile Thermostat does. Reinstall the
  requirements, and remove `pytest-homeassistant-custom-component` from an existing environment: its plugin no longer imports.
- The projects that the dashboard reads (Versatile Thermostat, `vtherm_api`, HACS) are located through the `VTHERM_*_DIR` variables
  instead of links in `external/`.
- `tests/test_marketplace_contract.py` records the answers of the real Marketplace in `shared/marketplace-answers.json`
  (`--update-marketplace-answers`), and `frontend/test/store-contract.test.ts` replays them, as for HACS.

### For plugin authors
- Nothing changes for plugins.

## [0.1.0-beta3]
The third beta.

### Added
- The page of an add-on shows the README of its repository in a **Documentation** card, in the language of the user when the
  repository has one, else the main README marked **(EN)**, with its relative links and images made absolute. The new administrator
  command `vtherm_dashboard/get_complement_readme` reads it for an add-on of the catalog only, and keeps it in memory for an hour.
- The Presets section shows the temperatures as a table: a row for each preset (frost, eco, comfort, boost) and a column for each
  situation (normal, away, air conditioning, air conditioning away), instead of up to fifteen fields in a list. The columns follow the
  presence feature and the AC mode, a cell without an entity shows "—", changed cells are marked, and a warning that does not block the
  save appears when the order frost ≤ eco ≤ comfort ≤ boost is not respected (the opposite in air conditioning). A thermostat that uses
  the central presets shows the table read-only, with a link to the presets of the general configuration, and a narrow card folds it into
  one block for each preset. The cells are compact number fields, not `ha-selector`, so that four columns fit on a card.
- Each section of a configuration shows its status in the menu, and in the drawer of a phone: a check mark when nothing required is
  missing, `Central` when it uses the central configuration, `N missing`, `Off` when its feature is off, `Error` after a save that refused
  one of its values. The status follows the draft before any save. After a refused save, the message above the actions offers to go to
  the first other section in error.
- The sections of the features that are off (window, motion, power, presence, auto start and stop, central boiler, heating failure
  detection) stay in the menu, in retreat, with an explanation of the feature and a switch that turns it on in the draft.
- Panels of estimation in the sections TPI, Window and Advanced of a thermostat, closed at first: what VT would do with the settings
  of the page, before saving. TPI: the heating share now, decomposed into the room and outdoor parts with a setpoint to try, then a
  replay over 24 h or 7 days of the share estimated against the one recorded by VT, with the time to reach the setpoint, the largest
  overshoot and the time within ±0.5°. Window: the replay of the detection by the drop of the temperature with the thresholds of the
  page. Advanced: the silences of the temperature sensors against the delay of the safety mode. The history is read from the recorder
  only while a panel is open, and every computed value is marked as an estimation.
- Help of the fields: each native field has a hint in plain language under its control, and a button (i) that opens, under the field,
  an explanation and a diagram of the setting, in English, French and German. The diagrams (cycle and formula of TPI, minimal delays,
  thresholds, curve of a valve, regulation, window, motion, safety, manual override, heating failure, spread of the switches) are drawn
  with the values of the draft and highlight the setting of the field that has the focus; the fields that share a diagram show it next
  to them.
- The overview of a thermostat shows seven cards, in display only: **Temperature** (gauge with the setpoint, outdoor temperature,
  requested → applied setpoint, regulated setpoint), **Mode and action** (with the reason, the sleep mode and the central mode),
  **Alerts** (messages, equipment unavailable, age of the measures against the safety delay, inhibition), **Heating** (TPI share and cycle),
  **Valve** (opening, and each valve), **Preset** (timed preset and manual override) and **Safety**. A card whose feature the thermostat
  does not have is hidden. The cards are in English, French and German, and none changes the thermostat.
- The overview of a thermostat shows six more cards, one for each feature that acts on it, in display only, after the base cards:
  **Window** (sensor, detection by the drop of temperature, bypass, and the effect now: off, eco, frost protection, fan only or none),
  **Motion** (with the preset of activity), **Load shedding**, **Auto start and stop** (automatic stop, feature enabled, accumulated
  error against its threshold, last switch), **Lock** and **Heating failure** (failures, probable cause with a link to the entity, check
  in progress, detection paused by its template). A feature that is off leaves no card.
- The overview of a thermostat shows seven cards of details, in display only, after the cards of the features: **Equipment** (state of
  each equipment, expected active but off, fan mode), **Auto TPI learning** (state, cycles, coefficients, confidence in percent, time
  constant, heating capacity, last status, start), **Central boiler** (whether the thermostat calls it), **Energy** (mean power with
  its curve over 24 h, energy used), **Humidity**, **Tracking of the equipment** (temperature sent, suspended tracking with its gaps)
  and, last, **Last 24 hours** on two columns (temperatures and heating share, read once the card is visible).
- The Overview page of the Dashboard tab shows seven cards, in display only: **Central mode**, **Presence**, **Thermostats** (how many
  heat, are idle, are off or are unavailable, and the thermostats in alert with a link to their overview), **Central boiler** (on or
  off, active devices against the threshold, the thermostats that call it, delayed activation, not ready), **Power asked of the boiler**
  (gauge with the threshold and curve over 24 h), **Power of the home** (power against the maximum, margin, total energy) and **Outdoor
  temperature** (value and curve over 24 h). A card whose feature is off or whose entity does not exist is hidden; with
  no thermostat and no central configuration, the page says that there is nothing to show yet. None changes the central mode or the
  presence.
- The grid of the widgets of the overview pages uses the width of the screen: a widget can take several columns or the whole row,
  and a minimal height; on a phone every card takes the whole width. Each widget is drawn in a card of Home Assistant. The common
  components of the native widgets (card, gauge, bars, icon of a state, row of a value, age of a measure) are ready; no widget is
  shown yet.

### Changed
- The add-ons pages are easier to read and to act on. The status of an add-on is an icon and a text with a contrast of at least 4.5:1,
  apart from its type, family and certification. A whole card opens the add-on and carries the action to do (**Configure**,
  **Restart Home Assistant**, **Open in HACS**). The versions ("1.2.0 → 1.3.0") and **Update available** come on top of the state.
  The label "Link only" is now **Manual install**.
- The lists of add-ons offer only the filter values that exist on the page, a **To handle** choice, a count, **Clear filters**, a
  sort (certification with headings, name, state), a summary of the add-ons that need an action, and on a phone the filters are behind
  a **Filters** button. The search, the filters and the sort are kept in the address.
- The page of an add-on is a header, an action card and a documentation card, side by side on a wide screen. It is shown as soon as the
  catalog is read, without waiting for HACS ("Reading HACS…"). A name with the `[EXPERIMENTAL]` prefix is shown without it and with a
  badge, and the page warns about it. The title of the tab starts with the name of the add-on. Descriptions keep their line breaks, and
  an English text shown to another language is marked **(EN)**.
- A blueprint is imported, and an add-on repository is added, with the windows of Home Assistant (My Home Assistant links), or with a
  copyable address when the integration `my` is not there. The window of confirmation of an installation shows the HACS category in
  the language of the user and the repository as a link.
- The breadcrumb of the dashboard centers its current segment, and keeps the last segment on one line on a phone.
- The fields of a native section are tiles on a grid that uses the width of the screen, on one column on a phone. The settings that
  are rarely changed are in a closed panel **Advanced settings (N)** at the end of their section, which opens by itself when one of
  them is refused or missing.
- The option "Use the central configuration" of a section is the switch **Customize for this thermostat**. The central values that a
  section uses are chips with the names of their entities, and a link opens the same section of the general configuration; without
  any central value, the section says that the defaults of Versatile Thermostat apply.
- The section Window asks how to detect an open window, with an opening sensor or by the drop of the temperature, and shows only the
  fields of that method. Choosing a method removes the values of the other one from the draft. Without a sensor, the method "Opening
  sensor" counts the sensor as missing.
- The Thermostats tab shows a tile for each thermostat, live: the temperature of the room and the setpoint, the action (heating,
  cooling, idle, off) with a dot of its color, the preset, and "Unavailable" when its climate entity is. The tiles keep the grouping by
  area, and the tile **New thermostat** at the end replaces the button **Create a thermostat**.
- Creating a thermostat or the central configuration is a page of configuration, like an existing one: a menu on the left, one
  section at a time, the draft kept from a section to another. A new thermostat first asks for its type on its own screen, with three cards (switch, climate, valve) that open the page of configuration when chosen, then has the sections Main attributes, Underlyings, TPI parameters when the type uses them, and Advanced parameters, so the TPI and advanced parameters that a thermostat without central configuration needs can be set at creation. The breadcrumb brings back the choice of the type. The central configuration has Main attributes, TPI parameters
  and Advanced parameters. **Create** and **Cancel** replace **Save** and **Discard**, and a warning at the top of the page, above the
  card, lists the missing fields by section until nothing is missing, and the required fields that are still empty are shown in red, marked "Required". Changing the type keeps the values that the new type accepts. The assistant of creation is gone, and the central
  configuration is no longer created at `/vtherm/<thermostats tab>/new/central`: **Create the central configuration** opens its sections
  in the Configuration tab.

- The menu of a thermostat and the sections of the central configuration are grouped under two headings, as the Configuration
  already was: **General settings** (main attributes, underlyings, features, presets, TPI parameters, valve regulation, advanced),
  then **Optional features** (central boiler, window, motion, power, presence, auto start and stop, synchronization of the
  temperature, lock, humidity, heating failure detection). The heading "Versatile Thermostat" of the Configuration is gone. The
  sections of the general settings no longer show a check mark when nothing is missing: they are always on.
- The section Humidity is `Off` while **Use humidity sensor** is unchecked, and the section Lock is `Off` while it blocks neither the
  users nor the automations. A thermostat that uses a central lock that blocks nothing shows `Central (off)`.
- The section Sync device internal temperature of a climate thermostat stays in the menu while the option is off, and turns it on in
  place, as the sections of the other features do.
- The tab "Advanced parameters" is now "Safety and manual override" ("Sécurité et dérogation", "Sicherheit und Übersteuerung"):
  it holds the safety mode, the manual override and the repair of an incorrect state, and its name no longer repeats the closed panel
  "Advanced settings (N)" of each section. Its description keeps the old name, which Versatile Thermostat still uses. Identifiers and
  addresses do not change.

- The inputs of a row of fields start at the same height: the fields and the switches of a row that holds an entity picker, whose
  name is above its input, move down to its input. A row without an entity picker keeps its height.
- The names of the fields fit on one line of their tile in English, French and German: the names of Versatile Thermostat that were
  too long, and whose second line covered the value (the safety delay, the thresholds of the window detection, the delays of the
  window, the power sensors, among others), have a short name in the dashboard; their hint keeps the details.

- The tab **Features** is gone from the menu of a thermostat and from the Configuration: each feature is turned on and off by the
  switch of its own section, in the group **Optional features**, which already showed the state of each one. The switch stays above
  the section while the feature is on, and the save actions are at the foot of its card while the feature is off, so a feature turned off
  in place is saved there. A value of the features that a save refuses puts the section of that feature in error. The values are saved in the
  step "features" of Versatile Thermostat, as before.

### Fixed
- The configuration flow of the dashboard no longer fails with "Invalid handler specified" when Home Assistant still runs a
  `vtherm_api` older than 0.11.0 after an update, since it only loads the new version at a restart. The dashboard now stays loadable
  and raises a repair that offers to restart Home Assistant.

### For contributors
- The tests are much faster in the dev container: `node_modules` is on volumes of the container (rebuild the container), the Python
  tests run in parallel with `pytest -n auto` and without the debug mode of the event loop outside the continuous integration
  (`VTHERM_ASYNCIO_DEBUG=1` turns it on), and the tests that run the real Versatile Thermostat have the marker `vtherm`
  (`pytest -m "not vtherm"` leaves them out). Measured in the dev container: Vitest from 72 s to about 8 s, pytest from 194 s to 19 s.
- `npm run test:docs` runs the checks of the documentation, which `npm test` now skips because they are long.
- The sample plugin (`examples/vtherm_sample_plugin/ui`) is no longer a workspace of the root `package.json`, so an SDK version that is not
  published yet can no longer make `npm ci` fail for the whole repository. The CI job `sample-plugin` builds the SDK, installs it in the
  sample from a tarball, then builds and tests the sample. When it fails, the run shows the warning "Sample plugin" and stays green. The
  release check of the version of the sample is unchanged.

### For plugin authors
- A configuration contribution (`general_config`, `thermostat_config`) can declare `status`, a pure function of its context that
  returns `complete`, `inherited` or `incomplete` with the number of missing values, shown in the menu; and `feature`, the key of the value
  that turns its feature on: while it is off, the section stays in the menu with the status `Off`, and its page shows the explanation
  `feature_intro.<feature>` of the catalog of the plugin with a switch drawn by the dashboard. `sectionStatusOf` and `isSectionStatus`
  read a status, and the fake host gives `host.status(entry, context)`. A message of `draft.messages` can carry an `action`. The change is
  compatible: a contribution without them shows only `Error` after a refused save.
- The help of a field is offered to the plugins: create the element `FIELD_HELP_ELEMENT` (`vtherm-field-help`) next to a field and
  give it `label`, `info`, and a diagram of the library (`diagram`, typed by `DiagramId`, with `values` and `highlight`) or your own SVG
  in its slot `diagram`. `defineFieldHelpMock()` of `@vtherm/dashboard-sdk/testing` simulates it in a test. The change is compatible.
- The SDK exports `CORE_MENU_GROUPS`, the groups of the menus that the core shares (`core:settings`, `core:features`): a section that
  declares one joins the heading of the native sections, which the dashboard translates. The prefix `core:` is reserved. `status` can
  also return `{ kind: "off" }`, for a section without `feature` that its values turn off, and `{ kind: "inherited", off: true }`,
  shown `Central (off)`. The native tabs follow a new order in the menus (see the page Native plugins): a tab placed `after` a native
  tab keeps its target, but its neighbors may change. The change is compatible.
- The title of the tab of `core_advanced` changes, not its contract: `core_advanced`, `core_advanced.tab.main`,
  `core_advanced.general.main`, the catalog key `title.advanced` and the keys of its fields stay, so a placement `after:core_advanced.tab.main`
  or a saved address keeps working. The change is compatible.
- **BREAKING**: the contributions `core.tab.features` and `core.general.features` no longer exist. A plugin placed `after:` or
  `before:` one of them gets the warning `target_missing` and goes last: place it relative to `core.tab.type` or `core.tab.main`.
- The SDK exports `getEntryEntities(hass, entryId)`, a pure and synchronous function that finds the entities of a configuration entry
  of Versatile Thermostat (a thermostat, or the central configuration) in the registries of `hass`: its `climate` entity, its entities
  by translation key (`byKey`) and every entity of its device. It calls nothing on the server and gives empty values when the entry or a
  registry is missing. `thermostatId` is the configuration entry, not the `climate` entity: a widget that read
  `hass.states[thermostatId]` read nothing, use `getEntryEntities(hass, thermostatId).climate`. The change is compatible.
- The type `Hass` describes, as optional and read-only, the registries `entities` and `devices` and the formatters
  `formatEntityState` and `formatEntityAttributeValue` of Home Assistant; `HassState` has the optional `entity_id`, `last_changed` and
  `last_updated`. The fake `hass` of `@vtherm/dashboard-sdk/testing` accepts `devices` and `entities`, and `setDevice` and `setEntity`
  fill them. The change is compatible.
- A `global_widget` receives `central`, the entry of the central configuration and its values (`{ entryId, values }`), in its
  properties and in the context of its visibility condition; it is absent when there is no central configuration. The change is
  compatible.
- The guide [Developing a plugin](docs/plugins/plugin-development.md#read-the-history) gives the recipe to read the history of an
  entity with `hass.callWS` and `history/history_during_period`, and the attributes of a thermostat whose history the recorder keeps.
- A `global_widget` or `thermostat_widget` can declare `size: { columns?: 1 | 2 | 3 | "full"; rows?: 1 | 2 | 3 }`. The grid of the
  widgets has as many columns of at least 280 px as its width holds, reduces a width to that number, gives `"full"` the whole row,
  gives a minimal height of `rows` × 140 px plus the gaps, has one column on a phone, and keeps the order of the placements (no dense
  filling). A wrong value, an unknown key or `size` on another hook is refused at registration with its path. The resolved entries
  carry `size` with its defaults (`resolveWidgetSize`). Each widget is drawn in a `ha-card`, and receives `narrow`. The change is
  compatible: a widget without `size` keeps one column and the height of its content.
- The page [Hooks and placement](docs/plugins/hooks-and-placement.md#conventions-of-the-widgets) gives the conventions of the
  widgets that the native widgets follow: identifier `<plugin>.widget.<name>`, title `widget.<name>.title`, hidden rather than empty,
  states of loading, empty and unavailable ("—", never 0), units and formats of Home Assistant, accessibility, theme, cost, and display
  only.

## [0.1.0-beta2]
The second beta.

### Added
- The project is under the Apache License 2.0 (`LICENSE`, `NOTICE`). The SDK `@vtherm/dashboard-sdk` carries both files: a plugin
  author, free or paid, keeps the licence and the notice of the author when the plugin includes the SDK.
- The list of the thermostats groups them by area of Home Assistant, ordered by floor then by name, with the thermostats without
  area at the end. **By area** and **By name** choose the order, remembered in
  the browser. The names of the areas and of the floors follow Home Assistant live. The selector of the menu orders the thermostats
  the same way and names each one with its area.
- `vtherm_dashboard/get_thermostats` gives the device, the climate entity, the area and the floor of each thermostat.

### Changed
- The Dashboard tab hides its menu while it has a single page, its overview, which then takes the full width.
- The dashboard is named "Versatile Thermostat" in the side menu and in its title, instead of "Home confort". An entry of the
  integration created before keeps its title until it is renamed in Home Assistant.
- The address of the dashboard is `/vtherm`, instead of `/home-confort`: update the links and bookmarks to its pages.
- Every control of the dashboard is a component of Home Assistant: entity pickers filtered by domain and device class, the
  underlyings in an ordered list, numbers with their unit, the switch commands with a service picker for each underlying, messages
  in `ha-alert`, confirmations in `ha-dialog` (leaving unsaved changes, installing and restarting in VT add-ons), cards, menus and
  spinners. An entity shown as text opens its card. Each control keeps a plain HTML fallback when Home Assistant does not load it.
- **Save** and **Discard** are at the foot of the card of each section, as in the configuration pages of Home Assistant: Discard on
  the left, Save on the right with the progress button of Home Assistant, which turns green with a check mark when the save succeeds
  and red with an alert icon when it fails. The bar that stayed at the bottom of the screen is gone, on a phone too: scroll to the
  foot of the card to save. The message "Saved." is gone; screen readers are still told.

### Fixed
- A thermostat can be created without a central configuration. The creation was refused with "no central configuration found":
  the fields that the user did not change were sent with the defaults of the forms of Versatile Thermostat (the central mode on),
  instead of the values that its flow proposes, as the screens of Home Assistant send them. The creation also sends the TPI and
  advanced parameters, with the defaults of Versatile Thermostat, that a thermostat without central configuration needs.
- Without a central configuration, every option that needs one is off and disabled, with its explanation: the control by the
  central mode and the central boiler, not only the use of the central configuration.
- The UI plugins are no longer lost when the central configuration of Versatile Thermostat is the only entry and is saved: the
  dashboard keeps the instance of `vtherm_api` that holds them.
- The panel follows the navigation again: Home Assistant set a property `route` on it that replaced the route of the panel.
- The dashboard is no longer empty when the user leaves it and comes back: the new panel gives the plugins whose modules the browser
  already evaluated to its registry again.

### For contributors
- `npm run dev` and `start-ha.sh --dev-frontend`: Home Assistant loads the panel and the native plugins from the TypeScript sources
  served by Vite (`VTHERM_DASHBOARD_DEV_SERVER`), so that a change is seen after a reload of the page, without a build or a restart.

### For plugin authors
- Every component receives `narrow`, true on a narrow screen such as a phone (`DisplayProps` in the SDK). The fake host of
  `@vtherm/dashboard-sdk/testing` gives `narrow: false` unless a test gives it. The change is compatible: nothing to migrate.
- The SDK has a contract for the fields of configuration (`FieldDefinition`, `selectorOf`) that gives the `ha-selector` of each
  field, and a loader of the components of Home Assistant (`ensureHaControls`, `haControlsStatus`). `@vtherm/dashboard-sdk/testing`
  adds `defineHaControlMocks`. The change is compatible: nothing to migrate.
- A configuration component (`general_config`, `thermostat_config`) receives `draft` (`DraftControls`): whether the draft has changes,
  whether a save is running, the translated messages to show above the actions, `save()` (which resolves to `success`, `error` or
  `partial`) and `discard()`. A contribution that draws the save actions at the foot of its own card declares
  `save_actions: "component"`; without it, the dashboard draws them in a card under the component. `ha-progress-button` is in
  `HA_CONTROLS`, and its simulated version in `defineHaControlMocks` records `actionSuccess()` and `actionError()`. The change is
  compatible: a plugin without `save_actions` keeps its save actions, under its component.

## [0.1.0]
The first version.

### For plugin authors
- The contract of the plugins starts here: seven hooks, six placements, typed translations, and the version constraint `dashboard_version`.
- A plugin is declared in Python with `register_ui_plugin` of `vtherm_api`, and contributes from a JavaScript module built with
  `@vtherm/dashboard-sdk`.
- Nothing to migrate.
