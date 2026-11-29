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

### Requirement: Palette border on every widget block
Every widget card SHALL carry a 3 px colored top border drawn from a rotation of five pastel tints of the current appearance. The tint SHALL be a stable function of the contribution identifier, not of its position. Color SHALL NOT be the only signal of a block.

#### Scenario: Neighbouring blocks
- **WHEN** two widget cards are shown side by side
- **THEN** their top borders differ by their tint, taken from the rotation of five

#### Scenario: The five tints
- **WHEN** the VTherm appearance is active
- **THEN** the rotation is the blue `#5f9df7`, the teal `#00b8a9`, the amber `#e0a63c`, the violet `#a78bfa` and the pink `#f472b6`

#### Scenario: Placement change
- **WHEN** the widgets are reordered, shown or hidden
- **THEN** every block keeps the tint it had for the same contribution identifier

#### Scenario: Third-party widget
- **WHEN** a plugin widget is rendered in the grid
- **THEN** the grid draws its top border from the rotation without changing the content of the plugin

#### Scenario: Home Assistant appearance
- **WHEN** the Home Assistant appearance is active
- **THEN** the five tints come from the variables of the theme and no literal color is used

### Requirement: Appearance change without reload
A change of appearance SHALL repaint the widgets of the visible page without a reload and without losing widget state.

#### Scenario: Switching appearance
- **WHEN** the user selects another appearance
- **THEN** the widgets on screen adopt the new palette immediately

#### Scenario: Widget grid geometry
- **WHEN** the appearance changes
- **THEN** the grid columns, row height, gap and minimum width stay unchanged
