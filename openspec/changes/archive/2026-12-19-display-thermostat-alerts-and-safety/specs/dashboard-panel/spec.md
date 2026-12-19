# Spec Delta

## ADDED Requirements

### Requirement: Thermostat tile alert and safety highlight
When a thermostat has one or more active alerts, its tile in the Thermostats tab SHALL highlight the card with a visible severity-colored border and display a list of the active alerts, each with an icon and translated text. Critical alerts (safety mode, heating failure, cooling failure, unavailable equipment) SHALL use error severity, warning alerts (load shedding, not ready, plugin inhibition) SHALL use warning severity, and error severity SHALL prevail on the border when both are active.

#### Scenario: Thermostat in safety mode
- **WHEN** a thermostat has `safety_detected` in `specific_states.messages` or `safety_manager.safety_state` set to `on`
- **THEN** its tile displays an error-colored border and lists the safety mode alert with an icon and translated text, and remains clearly visible without muted opacity even when `hvac_mode` is `off`

#### Scenario: Thermostat with heating or cooling failure
- **WHEN** a thermostat reports `heating_failure_state` or `cooling_failure_state` equal to `on` in `heating_failure_detection_manager`
- **THEN** its tile displays an error-colored border and lists the heating failure or cooling failure alert with an icon and translated text

#### Scenario: Thermostat with unavailable equipment
- **WHEN** a thermostat reports `underlying_unavailable` in `specific_states.messages` or a non-empty `unavailable_underlying_entities` list
- **THEN** its tile displays an error-colored border and lists the unavailable equipment alert with an icon and translated text

#### Scenario: Thermostat with warning-only alert
- **WHEN** a thermostat reports only warning alerts such as `overpowering_detected`, `is_ready` false (`not_initialized`), or `inhibition.inhibited` true
- **THEN** its tile displays a warning-colored border and lists each active warning with an icon and translated text

#### Scenario: Mixed critical and warning alerts
- **WHEN** a thermostat has both a critical alert (such as safety mode or heating failure) and a warning alert (such as load shedding)
- **THEN** the tile border uses the error color and the tile lists every active alert with its own icon, severity tone, and translated text

#### Scenario: Informational messages do not trigger tile alerts
- **WHEN** a thermostat has only informational messages in `specific_states.messages` (such as `target_temp_window_eco` or `target_temp_activity_detected`)
- **THEN** the tile shows no alert border and no alert list

#### Scenario: Appearances, themes, and narrow screens
- **WHEN** a thermostat tile in alert is rendered in either the `vtherm` or `home-assistant` appearance, in light or dark theme, or at 360 px width
- **THEN** its severity border and alert items stay legible using theme/palette variables, wrap without horizontal overflow, and expose an accessible alert indicator rather than relying on color alone

## MODIFIED Requirements

### Requirement: Compact thermostat tile states
Thermostat tiles SHALL keep the existing live name, type, temperature, action, preset, and unavailable information while presenting active states with restrained visual emphasis and active alerts with clear severity-coded emphasis and explicit alert items.

#### Scenario: Heating or cooling tile
- **WHEN** a thermostat climate entity reports heating or cooling
- **THEN** the tile keeps the action text and uses the shared active or semantic accent only as a secondary signal

#### Scenario: Alert tile
- **WHEN** a thermostat is in an active alert or unavailable state
- **THEN** the tile shows translated text and an icon or status indicator in addition to any severity border or accent color

#### Scenario: Mobile thermostat tile
- **WHEN** the thermostat list is displayed at 360 px
- **THEN** the tile uses the same one-column layout and no fixed-width decorative elements that cause overflow

### Requirement: Instant thermostat state read
A thermostat tile SHALL show `hvac_mode` on its top border and `hvac_action` in its background. When an active alert is present, the alert severity border SHALL highlight the tile and cancel any muted `off` opacity. Heating, cooling, idle, off, alert, and unavailable SHALL be distinguishable at a glance, and color SHALL NOT be the only cue.

#### Scenario: Heating
- **WHEN** a thermostat reports the heat mode and the heating action
- **THEN** its top border is orange, its background carries the heating tint, and it still shows its action as text

#### Scenario: Cooling
- **WHEN** a thermostat reports the cool mode and the cooling action
- **THEN** its top border is blue, its background carries the cooling tint, and it still shows its action as text

#### Scenario: Another active mode
- **WHEN** a thermostat reports the auto, the heat_cool, the dry or the fan_only mode
- **THEN** its top border is green

#### Scenario: Setpoint reached
- **WHEN** a thermostat reports the heat mode and the idle action
- **THEN** its top border stays orange and its background is neutral, so the intent and the activity read separately

#### Scenario: Idle
- **WHEN** a thermostat reports an active mode and no active action
- **THEN** its tile is visually distinct from a heating tile and from an off tile

#### Scenario: Off
- **WHEN** a thermostat reports the off mode without an active alert
- **THEN** its top border is grey, its background is neutral and muted, and it shows that it is off in text

#### Scenario: Off while in alert
- **WHEN** a thermostat reports the off mode while safety mode or another active alert is present
- **THEN** its tile is not muted, its border highlights the alert severity, and it displays both the off action text and the active alert item

#### Scenario: Unavailable
- **WHEN** a thermostat is unavailable or its state is unknown
- **THEN** its tile shows an alert indicator and an accessible text, and does not rely on a state color
