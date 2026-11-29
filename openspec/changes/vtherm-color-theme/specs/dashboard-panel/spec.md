# Spec Delta

## ADDED Requirements

### Requirement: VTherm color appearance
The dashboard SHALL offer two appearances: the VTherm appearance, selected by default, and the Home Assistant appearance. The VTherm appearance SHALL draw its accents from the VTherm palette while keeping the text, divider and radius values of the Home Assistant theme.

#### Scenario: First visit
- **WHEN** a user opens the dashboard and has never chosen an appearance
- **THEN** the dashboard renders in the VTherm appearance

#### Scenario: Return to the Home Assistant theme
- **WHEN** the user selects the Home Assistant appearance
- **THEN** every surface and accent is derived from the Home Assistant theme only, with no VTherm color left

#### Scenario: Light and dark themes
- **WHEN** the VTherm appearance is active in a light theme, or in a dark theme
- **THEN** text stays readable on every surface and no background or text color is fixed by the dashboard

### Requirement: Appearance selection control
The top bar SHALL offer the appearance selection next to the configuration entry, so a user reaches it without leaving the current page. The control SHALL state the current selection in text and SHALL NOT hide the configuration entry or any navigation control.

#### Scenario: Control placement
- **WHEN** the top bar is displayed on a wide screen
- **THEN** the appearance selection sits beside the configuration entry in the right zone of the top bar

#### Scenario: Selected appearance
- **WHEN** an appearance is active
- **THEN** the control shows which one is active, and its accessible name says what the control changes

#### Scenario: Narrow screen
- **WHEN** the top bar is displayed at 360 px
- **THEN** the appearance selection remains reachable, inside the existing touch-target rule, and adds no horizontal overflow

### Requirement: Persisted appearance choice
The dashboard SHALL remember the appearance that the user chose across reloads and SHALL fall back to the VTherm appearance when no valid choice is stored.

#### Scenario: Reload
- **WHEN** the user reloads the dashboard after choosing an appearance
- **THEN** the dashboard renders in that appearance

#### Scenario: Stored value unavailable
- **WHEN** the browser refuses storage access, or holds an unknown value
- **THEN** the dashboard renders in the VTherm appearance and stays usable

### Requirement: Instant thermostat state read
A thermostat tile SHALL show its state from both the mode and the action of the climate entity, on two separate visual channels: the background of the tile SHALL carry the `hvac_action`, its top border SHALL carry the `hvac_mode`. Heating, cooling, idle, off and unavailable SHALL be distinguishable at a glance, and color SHALL NOT be the only cue.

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
- **WHEN** a thermostat reports the off mode
- **THEN** its top border is grey, its background is neutral, and it shows that it is off in text

#### Scenario: Unavailable
- **WHEN** a thermostat is unavailable or its state is unknown
- **THEN** its tile shows an alert indicator and an accessible text, and does not rely on a state color
