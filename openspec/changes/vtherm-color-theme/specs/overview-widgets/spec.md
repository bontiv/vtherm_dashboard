# Spec Delta

## ADDED Requirements

### Requirement: Palette-driven widget accents
Widget cards, gauges, bars, value rows and state icons SHALL take their accent, active and semantic colors from the palette of the current appearance, so the widgets of one page read as one visual family.

#### Scenario: Active widget
- **WHEN** a widget presents an active state in the VTherm appearance
- **THEN** it uses the VTherm accent and keeps its text or icon signal

#### Scenario: Semantic widget
- **WHEN** a widget presents a warning, error or success
- **THEN** it uses the semantic color of the current appearance with an accessible text or icon

#### Scenario: Third-party widget
- **WHEN** a plugin widget is rendered in the widget grid
- **THEN** the shared surface, radius and accent are inherited from the current appearance without changing the plugin content

### Requirement: Appearance change without reload
A change of appearance SHALL repaint the widgets of the visible page without a reload and without losing widget state.

#### Scenario: Switching appearance
- **WHEN** the user selects another appearance
- **THEN** the widgets on screen adopt the new palette immediately

#### Scenario: Widget grid geometry
- **WHEN** the appearance changes
- **THEN** the grid columns, row height, gap and minimum width stay unchanged
