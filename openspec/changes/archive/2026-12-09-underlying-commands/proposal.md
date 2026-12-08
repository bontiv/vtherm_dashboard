# Proposal

## Why

The on and off commands of a thermostat over a switch cannot be entered with an attribute from the dashboard (issue #45, reported on
the HACF forum: the same change works from Devices & services). The command of each underlying is drawn as the service picker of Home
Assistant and one text field "Attribute and value". That field sends its text to the draft at each key, and the tab chooses its
controls from the text of the whole command: as soon as the administrator types the `:` of `option:comfort`, the command
`select_option/option:` cannot be read, so the two controls are replaced by a single raw text field under the cursor and the focus is
lost. The next keys go nowhere, and a save of what is left is refused by Versatile Thermostat with `vswitch_configuration_incorrect`.
Typing the reverse way flips the controls back and loses the focus again. The administrator also has to know the attribute and the
values that the device accepts, and the service picker offers the actions of every domain, although Versatile Thermostat always
calls the action in the domain of the underlying.

The services of the central boiler share these controls and have bugs of their own. Versatile Thermostat stores them as
`entity_id/domain.action[/attribute:value]`, with the domain in the action, but the dashboard writes the action without its domain,
which Versatile Thermostat refuses, and shows a well-formed service, with its domain, as raw text. An entity chosen before its action
is lost, as nothing is stored until an action is chosen.

## What Changes

- The action of a command is chosen in a list of the actions of the domain of its device only (the underlying, or the entity of a
  service of the central boiler), with the names translated by Home Assistant. The service picker of Home Assistant is no longer
  used for the commands.
- For the most common actions, the attribute is set by the dashboard and the value is chosen with a control that knows the device:
  - `climate.set_hvac_mode`: the attribute `hvac_mode`, a value among the HVAC modes of the device;
  - `climate.set_preset_mode`: the attribute `preset_mode`, a value among the presets of the device;
  - `climate.set_temperature`: the attribute `temperature`, a number within the limits of the device;
  - `select.select_option` and `input_select.select_option`: the attribute `option`, a value among the options of the device.
- For an action that has no predefined attribute, the attribute and the value are two separate text fields: the administrator never
  types the `:` between them. The value field is available once an attribute is entered.
- The controls of a command never change while the administrator types. A stored command that cannot be read is shown in a raw text
  field, and that row stays a raw text field until the draft is saved or discarded.
- A stored action that does not exist in the domain of the device is kept, shown with a warning, and its attribute and value are
  shown in the two text fields.
- A note tells the administrator when Versatile Thermostat cannot tell from the state of the device whether it is on, because the
  value of the command is not a state of the device (`set_temperature`, `set_preset_mode`), and an error tells when a value has a
  space, which the format of Versatile Thermostat does not accept.
- The services of the central boiler keep their entity selector, then use the same action, attribute and value controls, for the
  domain of the chosen entity. The action is stored with its domain. The entity stays while no action is chosen yet, and choosing an
  entity of another domain clears the action, the attribute and the value. An action of another domain, such as
  `homeassistant.turn_on`, is kept and shown with the warning, and a value that is a Home Assistant template stays in a raw text field.
- The stored format does not change: `service_name[/attribute[:value]]` for the commands of the underlyings, one per underlying in the
  order of the underlyings, and `entity_id/domain.action[/attribute:value]` for the services of the central boiler.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ha-native-controls`: the requirement on the on and off commands of a thermostat over a switch describes the list of the actions
  of the domain, the predefined attributes and their value controls, the separate attribute and value fields, controls that stay the
  same while typing, and the services of the central boiler that use the same controls and keep the domain of their action.

## Impact

- Frontend: `frontend/src/native/native-tab.ts` (`renderCommands`, `renderBoilerService`; `renderCommandControls`, `hasService` and
  the use of `ha-service-picker` are removed), `frontend/src/native/commands.ts` (the table of predefined attributes, the split and
  join of the action, the attribute and the value, and of a service of the boiler), the translations of the shell
  `frontend/src/shell-translations.ts` (en, fr, de).
- Tests: `frontend/test/commands.test.ts`, `frontend/test/native-ha-controls.test.ts`, `frontend/test/native-tabs.test.ts`.
- Docs: `docs/user/configuration.md` (the commands of a thermostat on switch and the services of the central boiler).
- No change in the backend, in Versatile Thermostat, in the WebSocket API or in the SDK. The stored configuration keeps its format,
  so existing thermostats need no migration.
