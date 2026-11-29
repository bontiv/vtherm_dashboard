# Spec Delta

## ADDED Requirements

### Requirement: Palette-driven configuration surfaces
Native configuration cards, advanced-settings panels and field tiles SHALL use the palette of the current appearance for their surfaces and accents, while keeping their existing responsive grid, grouping and automatic opening rules.

#### Scenario: Section card
- **WHEN** a native configuration section is displayed in the VTherm appearance
- **THEN** its card surface and its group accents come from the VTherm palette and the section title stays readable

#### Scenario: Advanced settings panel
- **WHEN** an advanced-settings panel is expanded
- **THEN** it is visually distinct from its collapsed state in either appearance

#### Scenario: Field states
- **WHEN** a field is focused, invalid or disabled
- **THEN** its state is visible in the current appearance, together with the existing text or icon of the state

#### Scenario: Narrow layout
- **WHEN** the configuration page is displayed at 360 px
- **THEN** the field grid stays one column and the palette adds no horizontal overflow
