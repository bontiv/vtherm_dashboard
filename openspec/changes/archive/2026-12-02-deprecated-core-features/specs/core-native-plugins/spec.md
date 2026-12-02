# Spec Delta

## ADDED Requirements

### Requirement: Notice on the deprecated features of the core
The sections of the automatic start and stop (thermostat) and of the heating failure detection (thermostat and general configuration) SHALL show, in the card of the switch of their feature, a warning notice that the feature of the core is deprecated, will be removed in 2027 and should be replaced by the corresponding plugin. The notice SHALL be shown while the feature is off and while it is on.

#### Scenario: Feature off
- **GIVEN** a thermostat over a climate whose automatic start and stop is off
- **WHEN** the user opens its section "Auto-start/stop"
- **THEN** the card of the switch shows the explanation of the feature, the deprecation notice and the switch

#### Scenario: Feature on
- **GIVEN** a thermostat whose heating failure detection is on
- **WHEN** the user opens its section of the heating failure detection
- **THEN** the card of the switch above the settings of the section shows the deprecation notice

#### Scenario: General configuration
- **WHEN** the user opens the section of the heating failure detection of the general configuration
- **THEN** the card of the switch shows the deprecation notice

#### Scenario: Other features
- **WHEN** the user opens the section of a feature that is not deprecated, such as the window or the motion
- **THEN** no deprecation notice is shown

#### Scenario: Language of the user
- **GIVEN** a user whose Home Assistant language is French
- **WHEN** the deprecation notice is shown
- **THEN** its text is in French

### Requirement: Notice on the switch that follows the underlying temperature
The tab of the underlyings of a thermostat over a climate SHALL show, at the top of its card, a warning notice that the switch "Follow underlying temp change" of Versatile Thermostat is deprecated, will be removed in 2027 and should be replaced by the plugin "VTherm climate replication". The tab of a thermostat over a switch or over a valve SHALL NOT show it.

#### Scenario: Thermostat over a climate
- **WHEN** the user opens the tab of the underlyings of a thermostat over a climate
- **THEN** the notice about the switch "Follow underlying temp change" is shown at the top of the card

#### Scenario: Thermostat over a switch
- **WHEN** the user opens the tab of the underlyings of a thermostat over a switch
- **THEN** no deprecation notice is shown

### Requirement: Link to the replacing plugin
Each deprecation notice SHALL link to the page of the replacing plugin in the Add-ons catalog of the dashboard: `jmcollin78/vtherm_auto_start_stop` for the automatic start and stop, `jmcollin78/vtherm_heating_failure_detection` for the heating failure detection, and `jmcollin78/vtherm_climate_replication` for the switch that follows the underlying temperature. Following the link SHALL NOT leave the dashboard.

#### Scenario: Open the replacing plugin
- **GIVEN** the deprecation notice of the automatic start and stop is shown
- **WHEN** the user follows its link
- **THEN** the dashboard opens the page of the add-on `jmcollin78/vtherm_auto_start_stop` in its Add-ons catalog, from which it can be installed

#### Scenario: Unsaved changes
- **GIVEN** the section has unsaved changes
- **WHEN** the user follows the link of the notice
- **THEN** the dashboard asks before leaving the section, as for any other navigation

#### Scenario: Plugin missing from the catalog
- **GIVEN** the catalog of the add-ons cannot be read or does not hold the replacing plugin
- **WHEN** the user follows the link of the notice
- **THEN** the Add-ons page says that the add-on is not found and offers to go back to the catalog

### Requirement: Deprecated features stay usable
A deprecation notice SHALL NOT prevent the user from turning the feature on or off, changing its settings or saving them.

#### Scenario: Turn a deprecated feature on
- **GIVEN** a thermostat whose heating failure detection is off
- **WHEN** the user turns the feature on and saves
- **THEN** the feature is saved as on, and its settings are shown below the notice
