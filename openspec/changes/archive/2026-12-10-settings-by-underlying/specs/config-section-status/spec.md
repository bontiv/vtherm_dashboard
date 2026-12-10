# Spec Delta

## ADDED Requirements

### Requirement: Missing values of the per-device settings
A section with one card per underlying device SHALL count one missing value for each card without its required entity: the opening entity for the valve regulation, the synchronization entity for the synchronization of the device temperature. The valve regulation SHALL also count one missing value per card without a closing entity when only some cards have one.

#### Scenario: Opening entity missing on one card
- **WHEN** a thermostat has two underlying climates and only the first card has an opening entity
- **THEN** the entry "Valve regulation" shows "1 missing" before any save

#### Scenario: Closing entities on some cards only
- **WHEN** every card has an opening entity and only the first of two cards has a closing entity
- **THEN** the entry shows "1 missing"

#### Scenario: No closing entity
- **WHEN** every card has an opening entity and no card has a closing entity
- **THEN** the entry shows the complete status

#### Scenario: Synchronization entity missing
- **WHEN** a thermostat has three underlying climates and the synchronization of the device temperature has an entity on the first card only
- **THEN** the entry "Synchronize device temperature" shows "2 missing" before any save
