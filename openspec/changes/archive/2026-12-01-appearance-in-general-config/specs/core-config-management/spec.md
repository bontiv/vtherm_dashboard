# Spec Delta

## ADDED Requirements

### Requirement: Appearance page outside the central configuration
The Appearance page SHALL be a browser preference and SHALL NOT be a field, a section or a draft of the central configuration entry. It SHALL stay reachable and usable whether or not a central configuration exists, and it SHALL show no Save, Create or unsaved-changes indicator.

#### Scenario: No central configuration
- **WHEN** no central configuration exists and the user opens the Appearance page
- **THEN** the page offers both appearances and applies the choice at once

#### Scenario: Central configuration unsaved
- **WHEN** the central configuration form holds unsaved changes and the user changes the appearance
- **THEN** the unsaved changes of the form are neither saved nor discarded by the change of appearance

#### Scenario: Nothing written to Home Assistant
- **WHEN** the user changes the appearance
- **THEN** no configuration entry of Versatile Thermostat is written
