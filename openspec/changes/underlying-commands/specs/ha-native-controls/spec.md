# Spec Delta

## MODIFIED Requirements

### Requirement: Commandes d'allumage et d'extinction d'un thermostat sur interrupteur
Pour un thermostat sur interrupteur, les commandes d'allumage et d'extinction optionnelles SHALL être saisies avec des contrôles Home Assistant, une commande par sous-jacent, affichée en face de l'entité à laquelle elle s'applique. L'action d'une commande SHALL être choisie parmi les actions du domaine de cette entité seulement. Les valeurs proposées au brouillon SHALL garder le format `service_name[/attribute:value]`, une chaîne par sous-jacent, dans l'ordre des sous-jacents.

#### Scenario: Sous-jacent qui n'est pas un switch
- **WHEN** le thermostat a un sous-jacent `select` ou `climate`
- **THEN** les commandes d'allumage et d'extinction de ce sous-jacent sont affichées et signalées comme requises, avec une liste des actions de son domaine, nommées comme Home Assistant les nomme, puis les contrôles de l'attribut et de sa valeur

#### Scenario: Sous-jacent de type switch
- **WHEN** le sous-jacent est un `switch` ou un `input_boolean`
- **THEN** les commandes sont optionnelles et peuvent rester vides, et la liste ne propose que les actions de ce domaine, comme allumer, éteindre et basculer

#### Scenario: Actions d'un autre domaine
- **WHEN** le sous-jacent est un `select`
- **THEN** la liste des actions ne propose ni `climate.set_hvac_mode` ni aucune autre action hors du domaine `select`

#### Scenario: Valeur enregistrée
- **WHEN** l'utilisateur renseigne une action, un attribut et une valeur pour un sous-jacent
- **THEN** le brouillon contient la chaîne `service_name/attribute:value` à la position de ce sous-jacent

#### Scenario: Valeur existante illisible
- **WHEN** une commande enregistrée n'a pas le format attendu
- **THEN** elle est affichée telle quelle dans un champ texte Home Assistant, sans être perdue ni réécrite

#### Scenario: Service absent de la liste
- **WHEN** l'action enregistrée d'une commande n'existe pas dans le domaine de son entité, ou Home Assistant ne la liste pas
- **THEN** l'action reste sélectionnée, est signalée par un avertissement indiquant que l'appareil ne la propose pas, et son attribut et sa valeur sont affichés dans les deux champs texte, sans perte

#### Scenario: Services de la chaudière centrale
- **WHEN** l'onglet de la chaudière centrale affiche les services d'activation et de désactivation
- **THEN** chacun est saisi avec un sélecteur d'entités, puis les mêmes contrôles d'action, d'attribut et de valeur qu'une commande de sous-jacent, pour le domaine de l'entité choisie, et la valeur enregistrée garde le format `entity_id/domaine.action[/attribut:valeur]`

## ADDED Requirements

### Requirement: Predefined attribute of the common actions
For the actions `climate.set_hvac_mode`, `climate.set_preset_mode`, `climate.set_temperature`, `select.select_option` and `input_select.select_option`, the dashboard SHALL set the attribute of the command itself and SHALL draw its value with a control that offers what the device of the command accepts. The administrator SHALL NOT type the attribute nor the separator between the attribute and the value.

#### Scenario: Option of a select
- **WHEN** the administrator picks the action `select_option` for a `select` underlying whose options are `comfort`, `eco` and `frost`
- **THEN** the dashboard offers these three options as the value, and picking `comfort` stores `select_option/option:comfort`

#### Scenario: HVAC mode of a climate
- **WHEN** the administrator picks the action `set_hvac_mode` for a `climate` underlying whose HVAC modes are heat and off
- **THEN** the dashboard offers these two modes as the value, and picking heat stores `set_hvac_mode/hvac_mode:heat`

#### Scenario: Preset of a climate
- **WHEN** the administrator picks the action `set_preset_mode` for a `climate` underlying
- **THEN** the dashboard offers the presets of that device as the value, and stores `set_preset_mode/preset_mode:<preset>`

#### Scenario: Temperature of a climate
- **WHEN** the administrator picks the action `set_temperature` for a `climate` underlying
- **THEN** the value is a number within the minimum and maximum temperatures of that device, and entering 19 stores `set_temperature/temperature:19`

#### Scenario: Value that the device does not list
- **WHEN** the stored value of a predefined attribute is not among the values that the device offers, or the device is unavailable
- **THEN** the value is shown and kept, and the administrator can still enter a value of their own

#### Scenario: Action changed
- **WHEN** the administrator picks another action for a command
- **THEN** the attribute and the value of the previous action are cleared

### Requirement: Free attribute and value of the other actions
For an action that has no predefined attribute, the attribute and the value of a command SHALL be two separate text fields, joined by the dashboard as `attribute:value`. The value field SHALL be available only once an attribute is entered, and neither field SHALL accept a character that would make the command unreadable by Versatile Thermostat.

#### Scenario: Attribute and value entered
- **WHEN** the administrator picks the action `set_fan_mode` for a `climate` underlying, types `fan_mode` as the attribute, then `low` as the value
- **THEN** the draft holds `set_fan_mode/fan_mode:low`

#### Scenario: No value yet
- **WHEN** the administrator has typed an attribute and no value
- **THEN** the draft holds `service_name/attribute`, and the attribute stays shown

#### Scenario: Attribute cleared
- **WHEN** the administrator clears the attribute of a command that has a value
- **THEN** the value is cleared too and the draft holds the action alone

#### Scenario: Separator or space typed
- **WHEN** the administrator types a space, a `/` or a `:` in the attribute, or a space in the value
- **THEN** the character is not entered

### Requirement: Controls of a command that stay the same while typing
The controls of a command SHALL NOT be replaced while the administrator edits that command: the choice between the structured controls and the raw text field SHALL be made from the value read when the row is first shown, and a row shown as raw text SHALL stay raw text until the draft is saved or discarded or the thermostat changes.

#### Scenario: Typing an attribute and its value
- **WHEN** the administrator types `fan_mode` in the attribute field, then `low` in the value field
- **THEN** each field keeps the focus while it is typed in and no control of the row is replaced

#### Scenario: Raw text that becomes readable
- **WHEN** a command shown as raw text becomes readable while the administrator types in it
- **THEN** the raw text field stays and keeps the focus

#### Scenario: Draft discarded
- **WHEN** the administrator discards the draft after editing a raw command into a readable one
- **THEN** the rows are drawn again from the stored values

### Requirement: Services of the central boiler
A service of the central boiler SHALL be read into an entity, an action of the domain of that entity, an attribute and a value, and SHALL be stored as `entity_id/domain.action[/attribute:value]`, with the domain in the action, as Versatile Thermostat requires. The entity SHALL stay chosen while no action is chosen yet.

#### Scenario: Stored service read
- **WHEN** the activation service of the boiler is `input_boolean.boiler/input_boolean.turn_on`
- **THEN** the entity selector shows `input_boolean.boiler`, the action list offers the actions of `input_boolean` with `turn_on` selected, and saving without a change stores the same text

#### Scenario: Service entered
- **WHEN** the administrator picks the entity `climate.boiler`, the action `set_temperature` and the temperature 21
- **THEN** the draft holds `climate.boiler/climate.set_temperature/temperature:21`

#### Scenario: Entity chosen before its action
- **WHEN** the administrator picks an entity and no action yet
- **THEN** the entity stays shown and the action list offers the actions of its domain

#### Scenario: Entity of another domain
- **WHEN** the administrator replaces the entity by one of another domain
- **THEN** the action, the attribute and the value are cleared

#### Scenario: Action of another domain
- **WHEN** a stored service calls an action of another domain than its entity, such as `switch.boiler/homeassistant.turn_on`
- **THEN** the action stays selected with the warning that the device does not offer it, and the service is stored unchanged

#### Scenario: Template value
- **WHEN** the value of a stored service is a Home Assistant template
- **THEN** the service is shown as it is in a text field, without being lost or rewritten

#### Scenario: Attribute without a value
- **WHEN** a service of the boiler has an attribute and no value
- **THEN** the row shows an error that Versatile Thermostat requires a value for the attribute

### Requirement: Notes on a command that Versatile Thermostat cannot use fully
The row of a command SHALL tell the administrator when the value of its command cannot be a state of its device, so that Versatile Thermostat cannot tell from that state whether the device is on. The row of a command of an underlying SHALL show an error when its value contains a space, which the format of Versatile Thermostat does not accept for these commands.

#### Scenario: Command whose value is not a state of the device
- **WHEN** the on command of a `climate` underlying is `set_temperature/temperature:19` or `set_preset_mode/preset_mode:comfort`
- **THEN** the row shows a note that Versatile Thermostat sends the command but cannot tell from the state of the device whether it is on

#### Scenario: Option with a space
- **WHEN** the administrator picks an option of a `select` that contains a space, such as `Comfort plus`
- **THEN** the row shows an error that Versatile Thermostat does not accept a space in the value
