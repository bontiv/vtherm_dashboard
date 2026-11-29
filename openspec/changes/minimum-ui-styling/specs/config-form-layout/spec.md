# Spec Delta

## ADDED Requirements

### Requirement: Consistent configuration card surface
Native configuration section cards SHALL use a compact shared surface that differentiates the card from the page, grouping, advanced panel, and field controls without hiding field structure. The surface SHALL follow Home Assistant theme variables.

#### Scenario: Native section card
- **WHEN** a native configuration section is displayed
- **THEN** the section card retains the available page width and uses the shared border, radius, background, and spacing conventions

#### Scenario: Custom theme
- **WHEN** a custom Home Assistant theme is active
- **THEN** the section card and field controls use theme-owned backgrounds, text, borders, and accent values

#### Scenario: Card fallback
- **WHEN** `ha-card` is unavailable
- **THEN** the fallback section card uses the same surface conventions and remains free of horizontal overflow

### Requirement: Advanced settings visual grouping
Advanced settings SHALL remain visibly separate from essential fields while staying compact and structurally consistent with the rest of the configuration form.

#### Scenario: Collapsed advanced settings
- **WHEN** advanced fields are collapsed
- **THEN** the panel title and count remain readable and the panel uses a subtle grouped surface instead of a separate heavy card

#### Scenario: Expanded advanced settings
- **WHEN** advanced fields open
- **THEN** the panel expands in place and the fields retain the existing two-level and label alignment rules

#### Scenario: Advanced validation error
- **WHEN** an advanced field is invalid or required
- **THEN** the panel opens and the field keeps the same visible error treatment and shared accent semantics

### Requirement: Field state and control emphasis
Native fields SHALL use consistent rest, hover, focus, invalid, and disabled presentation without changing their selector types or alignment.

#### Scenario: Field focus
- **WHEN** a field or checkbox is focused with a pointer or keyboard
- **THEN** the control has a visible theme-derived focus indicator with enough contrast

#### Scenario: Invalid field
- **WHEN** a field value is rejected
- **THEN** the field and field name remain visible with the existing error text and semantic warning or error accent

#### Scenario: Mobile field control
- **WHEN** a native section is displayed at 360 px
- **THEN** field controls preserve the single-column layout and all interactive targets remain at least 44 px high
