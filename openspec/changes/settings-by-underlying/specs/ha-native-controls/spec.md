# Spec Delta

## ADDED Requirements

### Requirement: Settings per underlying device
The settings that Versatile Thermostat stores as one value per underlying device SHALL be entered in one card per underlying device, titled with that device, in the order of the underlyings: the valve settings (opening and closing entities, minimum and maximum openings) and the synchronization entities of the device temperature. Each value SHALL use a Home Assistant control: an entity selector for one entity, an integer number selector in % for an opening.

#### Scenario: Thermostat over a climate with two devices
- **WHEN** the valve regulation tab of a thermostat over a climate with two underlying climates is shown
- **THEN** it shows two cards, each titled with its climate, each with an opening entity, a closing entity, a minimum opening and a maximum opening

#### Scenario: Thermostat over a valve
- **WHEN** the underlyings tab of a thermostat over a valve with three valves is shown
- **THEN** after the list of valves it shows three cards, each titled with its valve, each with a minimum and a maximum opening

#### Scenario: Synchronization of the device temperature
- **WHEN** the tab of the synchronization of the device temperature of a thermostat with two underlying climates is shown
- **THEN** it shows the option "Apply offset calibration" once, then two cards, each titled with its climate, each with its synchronization entity

#### Scenario: Synchronization entity follows the calibration option
- **WHEN** "Apply offset calibration" is checked, then unchecked
- **THEN** the label and hint of the entity of each card ask first for the calibration offset entity of the device, then for its entity that takes an outside temperature

#### Scenario: No separator typed
- **WHEN** the administrator enters a minimum opening of a valve
- **THEN** the field accepts an integer only, and the user never types a separator between the values of several valves

#### Scenario: Underlying added
- **WHEN** the administrator adds an underlying device
- **THEN** a new empty card for that device appears after the others in each of these tabs, without changing the values of the other cards

#### Scenario: No underlying yet
- **WHEN** one of these tabs is shown for a thermostat that has no underlying device yet
- **THEN** it says that the underlyings must be chosen first, instead of the cards

### Requirement: Stored format of the per-device settings
The values proposed to the draft SHALL keep the format of Versatile Thermostat: entity lists in the order of the underlyings, and the minimum and maximum openings as integers separated by commas in the order of the underlyings. No list saved to Versatile Thermostat SHALL contain an empty position.

#### Scenario: Opening entities
- **WHEN** the administrator picks an opening entity on the second card
- **THEN** the draft holds that entity at the second position of `opening_degree_entity_ids`

#### Scenario: Synchronization entities
- **WHEN** the administrator picks a synchronization entity on the second card
- **THEN** the draft holds that entity at the second position of `sync_entity_ids`

#### Scenario: Openings
- **WHEN** the administrator sets the minimum openings of three valves to 20, 25 and 30
- **THEN** the draft holds `min_opening_degrees` as `20,25,30`

#### Scenario: Empty card between filled ones
- **WHEN** the minimum opening is set on the first and third cards and left empty on the second
- **THEN** the draft holds 0, the default of Versatile Thermostat, at the second position

#### Scenario: Empty maximum between filled ones
- **WHEN** the maximum opening is set on the first and third cards and left empty on the second
- **THEN** the draft holds the maximum of the second valve entity (100 when it is unknown) at the second position

#### Scenario: Trailing empty cards
- **WHEN** only the first card has a maximum opening
- **THEN** the draft holds that single value, and Versatile Thermostat applies its default to the other valves

#### Scenario: No value at all
- **WHEN** every card leaves the minimum opening empty
- **THEN** the draft holds an empty `min_opening_degrees`

#### Scenario: Opening entity missing on a card
- **WHEN** the administrator saves while the first of two cards has no opening entity
- **THEN** the save is refused with the error "valve_regulation_nb_entities_incorrect" on the opening entities, and the configuration is not changed

#### Scenario: Synchronization entity missing on a card
- **WHEN** the administrator saves while the second of two cards has no synchronization entity
- **THEN** the save is refused with the error "sync_device_internal_temp_nb_entities_incorrect" on the synchronization entities, and the configuration is not changed

### Requirement: Closing entities on every card or on none
The closing entities SHALL be set either on every card or on none. When only some cards have one, the tab SHALL show an error that asks for a closing entity on every device or on none, and the save SHALL be refused without calling Versatile Thermostat.

#### Scenario: No closing entity
- **WHEN** no card has a closing entity
- **THEN** the draft holds no closing entity and no error is shown

#### Scenario: Some closing entities
- **WHEN** one card out of two has a closing entity
- **THEN** the error is shown in the tab and the card without a closing entity is marked

#### Scenario: Save refused
- **WHEN** the administrator saves with a closing entity on one card out of two
- **THEN** the save is refused with the error "valve_regulation_nb_entities_incorrect" on the closing entities, and the configuration is not changed

### Requirement: Per-device settings that cannot be read
A stored per-device value that the cards cannot read (an opening that is not an integer, or more values than devices) SHALL be shown as it is, without being lost or rewritten, until the administrator changes it.

#### Scenario: Decimal value
- **WHEN** the stored `min_opening_degrees` is `5.5`
- **THEN** the tab shows `5.5` in a Home Assistant text field, and the draft is not changed while the administrator does not edit it

#### Scenario: More values than devices
- **WHEN** the stored `max_opening_degrees` has three values for two devices
- **THEN** the third value is shown in an extra card without a device, which the administrator can clear

#### Scenario: More entities than devices
- **WHEN** the stored opening or synchronization entities are more than the underlying devices
- **THEN** the extra entities are shown in extra cards without a device, which the administrator can clear
