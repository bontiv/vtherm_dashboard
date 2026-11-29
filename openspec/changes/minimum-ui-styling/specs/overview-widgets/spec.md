# Spec Delta

## ADDED Requirements

### Requirement: Shared widget visual hierarchy
Native and third-party widgets SHALL expose a compact visual hierarchy that distinguishes the title, primary value or state, secondary values, and alerts. The styling SHALL use Home Assistant theme variables and SHALL keep the existing widget host, plugin contract, and card fallback behavior unchanged.

#### Scenario: Primary value
- **WHEN** a widget presents one dominant measured value
- **THEN** the value is visually stronger than labels and secondary text without changing the accessible name or unit

#### Scenario: Widget state
- **WHEN** a widget presents loading, empty, unavailable, active, warning, error, or success information
- **THEN** it uses the shared state presentation with text or an icon in addition to any accent color

#### Scenario: Third-party widget
- **WHEN** a widget from a third-party plugin is rendered in the widget grid
- **THEN** the host preserves the shared card surface, border, radius, and theme variables while leaving the plugin's own content implementation intact

### Requirement: Restrained widget state accents
The dashboard SHALL indicate active and semantic states with a clear accent, drawn from the VTherm palette when the VTherm appearance is selected and from the Home Assistant theme otherwise, and status color SHALL NOT be the only state signal.

#### Scenario: Active state
- **WHEN** an active state is displayed in a widget
- **THEN** the accent uses the accent of the current appearance, together with its accessible text or icon

#### Scenario: Semantic alert
- **WHEN** warning, error, or success information is displayed
- **THEN** the dashboard uses the semantic color of the appearance together with an accessible text or icon

#### Scenario: Unchanged light and dark themes
- **WHEN** the user changes or reloads a Home Assistant theme
- **THEN** widget surfaces and state accents stay readable in the new theme, without any fixed background or text color

### Requirement: Compact widget presentation
Widget card content SHALL use consistent title, block, and control spacing without reducing the existing minimum touch target or changing grid dimensions.

#### Scenario: Dense desktop content
- **WHEN** widgets are displayed on a wide screen
- **THEN** titles and primary blocks remain compact while long values wrap and secondary rows keep their existing grid slots

#### Scenario: Narrow-screen content
- **WHEN** widgets are displayed at 360 px or 375 px
- **THEN** the styling adds no horizontal overflow and interactive controls retain the existing 44 px touch-target rule
