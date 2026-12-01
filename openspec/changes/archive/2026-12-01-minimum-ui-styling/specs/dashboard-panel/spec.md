# Spec Delta

## ADDED Requirements

### Requirement: Consistent interactive surfaces
Panel controls SHALL use a consistent theme-derived surface treatment for rest, hover, focus, active, and disabled states. The treatment SHALL remain usable with custom Home Assistant themes and SHALL not change navigation behavior.

#### Scenario: Interactive tile rest state
- **WHEN** a thermostat tile or plugin card is shown
- **THEN** it uses the shared card surface, radius, border or theme-owned shadow, and readable primary and secondary text

#### Scenario: Hover and keyboard focus
- **WHEN** a pointer or keyboard reaches an interactive tile or control
- **THEN** the element has a visible accent and a focus indicator that remains distinct from its rest state

#### Scenario: Active tab or menu entry
- **WHEN** a top tab or side-menu entry is active
- **THEN** the active item has a clear theme-derived accent without moving, replacing, or hiding its label

#### Scenario: Disabled control
- **WHEN** a control is unavailable or disabled
- **THEN** it is visually muted and remains distinguishable from a normal resting control

### Requirement: Compact thermostat tile states
Thermostat tiles SHALL keep the existing live name, type, temperature, action, preset, and unavailable information while presenting active and alert states with restrained visual emphasis.

#### Scenario: Heating or cooling tile
- **WHEN** a thermostat climate entity reports heating or cooling
- **THEN** the tile keeps the action text and uses the shared active or semantic accent only as a secondary signal

#### Scenario: Alert tile
- **WHEN** a thermostat is in an alert or unavailable state
- **THEN** the tile shows text and an icon or status indicator before relying on accent color

#### Scenario: Mobile thermostat tile
- **WHEN** the thermostat list is displayed at 360 px
- **THEN** the tile uses the same one-column layout and no fixed-width decorative elements that cause overflow

### Requirement: Minimal action and notice styling
Action cards and notices SHALL use compact theme-derived surfaces and retain clear primary and secondary actions. The styling SHALL preserve safe-area, drawer, breadcrumb, and mobile touch-target behavior.

#### Scenario: Save and discard actions
- **WHEN** draft save actions are displayed
- **THEN** the primary action is visually stronger than secondary and discard actions while labels and disabled states remain explicit

#### Scenario: Notice or warning
- **WHEN** a dashboard notice or warning is displayed
- **THEN** it uses the shared warning surface and remains readable in light and dark themes

#### Scenario: Narrow action footer
- **WHEN** the last card's actions are shown above a phone navigation bar
- **THEN** the action surface remains above the safe area and does not introduce horizontal overflow
