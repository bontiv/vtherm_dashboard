# Design

## Context

See proposal.md - Why. The commands of the underlyings are drawn by `renderCommands` in `frontend/src/native/native-tab.ts`, one row
per underlying, and each row by `renderCommandControls`: an `ha-service-picker` and one `ha-selector` text field for
`attribute:value`, or a single raw text field. `renderCommandControls` picks between the two from `parseCommand(text)` at each render,
and the text field sends its text to the draft at each key, which is the cause of issue #45. `renderBoilerService` reuses
`renderCommandControls` for the services of the central boiler, with the domain of the chosen entity.

The pure functions live in `frontend/src/native/commands.ts` (`parseCommand`, `formatCommand`, `commandsByUnderlying`,
`storedCommands`, `parseBoilerService`, `formatBoilerService`, `needsCommands`), tested in `frontend/test/commands.test.ts`.

What Versatile Thermostat does with a command (`underlyings.py`, `UnderlyingSwitch`):

- it calls the action in the domain of the underlying (`self._domain`), whatever domain the dashboard had in mind;
- it reads `command[/argument[:value]]` with `^(?P<command>[^\s/]+)(?:/(?P<argument>[^\s:]+)(?::(?P<value>[^\s]+))?)?$`, so a
  value cannot contain a space, and an argument without a value is accepted and ignored;
- it keeps the value of the on and off commands as the states that mean on and off, and compares the state of the device with them
  (`_get_observed_state`, used by `is_device_active`). With `set_temperature` or `set_preset_mode` the value is never the state of a
  climate, so Versatile Thermostat cannot tell whether the device is on.

What Versatile Thermostat does with a service of the central boiler (`commons.py`, `check_and_extract_service_configuration`, checked
by the config flow, which reports `service_configuration_format` on the field):

- it reads `entity_id/domain.action[/attribute:value]`: the domain is required in the action, and the action is called in that
  domain, which can differ from the domain of the entity (`homeassistant.turn_on`);
- an attribute needs a non-empty value; a value that is not a template cannot contain `/` or `:`, and spaces are only stripped at the
  ends, so a value can hold an inner space;
- a value that starts with `{{`, `{%` or `{#` is a template and can contain `/` and `:`.

Today the dashboard breaks this format: `formatBoilerService` writes the action without its domain, which Versatile Thermostat
refuses; `parseBoilerService` does not read an action with its domain, so a valid stored service is shown as raw text; and
`formatBoilerService` returns an empty text while no action is chosen, so an entity picked first is lost.

What Home Assistant gives (checked on the dev instance, Home Assistant 2026.11):

- `hass.services[domain]` lists the actions of a domain (for `climate`: `turn_on`, `turn_off`, `toggle`, `set_hvac_mode`,
  `set_preset_mode`, `set_temperature`, `set_humidity`, `set_fan_mode`, `set_swing_mode`, `set_swing_horizontal_mode`);
- `hass.localize("component.<domain>.services.<action>.name")` names an action, once the `services` translations of the domain are
  loaded (`hass.loadBackendTranslation("services", domain)`);
- `ha-selector` with `{ state: { entity_id } }` (and `attribute` for an attribute) offers the states of that entity, translated, and
  accepts a custom value; it is loaded on demand by `ha-selector` and renders inside the tree of Home Assistant, where the tabs are.
- `ha-service-control` was considered and rejected: it always shows a target editor and allows several data fields.

## Goals / Non-Goals

**Goals:**

- The rows of the commands and the services of the boiler share one set of controls: action, attribute, value.
- The table of predefined attributes and the split and join of a command stay pure functions in `commands.ts`, tested on their own.
- The controls of a row never change because of what is typed in that row.

**Non-Goals:**

- Any change of the stored format, of the backend, of Versatile Thermostat or of the SDK.
- Reading the fields of an action from its description in Home Assistant for the actions outside the table: they get the free fields.
- A check of the value against the device before saving: Versatile Thermostat stays the judge, its error is still shown.

## Decisions

### A list of the actions of the domain instead of `ha-service-picker`

The action is an `ha-selector` with a `select` selector, in dropdown mode, whose options are the keys of `hass.services[domain]`,
labelled with `hass.localize` and falling back to the action id. The tab asks `hass.loadBackendTranslation("services", domain)` once
per domain shown, then draws again. A stored action that is not in the list is added as an option labelled with its id, and the row
shows the warning of the spec.

Alternative considered: keep `ha-service-picker`. Rejected: it cannot be limited to a domain, and an action of another domain is
saved under the domain of the underlying by Versatile Thermostat, which calls an action that may not exist.

### A table of predefined attributes

`commands.ts` gets a table keyed by `domain.action`:

| Key | Attribute | Value control |
| --- | --- | --- |
| `climate.set_hvac_mode` | `hvac_mode` | `state` selector on the entity |
| `climate.set_preset_mode` | `preset_mode` | `state` selector on the entity, attribute `preset_mode` |
| `climate.set_temperature` | `temperature` | `number` selector, `min_temp` / `max_temp` / `target_temp_step` of the entity, else 7 / 35 / 0.5 |
| `select.select_option`, `input_select.select_option` | `option` | `state` selector on the entity |

The table also says which values are not states of the device (`set_temperature`, `set_preset_mode`), for the note of the spec. The
table is written in the code rather than read from the descriptions of the actions: it is short, its behavior is predictable and
tested, and the descriptions of other actions vary in shape.

A stored command whose action is in the table but whose attribute is not the predefined one (for example
`set_hvac_mode/mode:heat`) is shown with the free fields, so nothing is lost.

### Free attribute and value as two fields

The free fields are two `ha-selector` text fields. The attribute field drops whitespace, `/` and `:`, the value field drops
whitespace, before the value reaches the draft. The value field is disabled while the attribute is empty, and clearing the attribute
clears the value. With these rules every state of the row is one of `action`, `action/attribute` or `action/attribute:value`, all
readable by `parseCommand` and by Versatile Thermostat, so reading the draft back always gives the same fields.

Alternative considered: one field `attribute:value` that never swaps. Rejected: the administrator still types the separator, and
`attribute:` is a state that Versatile Thermostat refuses.

### Raw rows decided once

The tab keeps a set of the rows shown as raw text, keyed by field and position. A row joins the set when it is drawn with a value
that `parseCommand` cannot read; the structured controls cannot produce such a value, so only a stored value or the raw field itself
can. The set is cleared when the draft settles (saved or discarded) and when the thermostat changes, where `willUpdate` already
resets `picked`. The same rule applies to the services of the boiler, whose raw state comes from `splitBoilerService`.

Alternative considered: decide from the text at each render, as today. Rejected: it is the cause of the issue.

### Value with a space

The `state` selector can return an option with a space. The value is stored as chosen and the row shows an error from the catalog of
the shell: removing or replacing the space would select another option, and Versatile Thermostat refuses the command anyway. The
services of the boiler accept an inner space, so their rows show no such error.

### Services of the central boiler

The boiler keeps its entity selector, then draws `renderCommandRow`-like controls for the domain of the chosen entity. Two pure
functions in `commands.ts`, `splitBoilerService` and `joinBoilerService`, replace `parseBoilerService` and `formatBoilerService`:
they read and write the entity, the domain and the action, the attribute and the value, with the rules of Versatile Thermostat above.

- A stored action whose domain is not the domain of the entity is shown as an unknown action whose id is `domain.action`, with the
  warning, and is stored back unchanged.
- A template value, or a text that `splitBoilerService` cannot read, gives a raw row, with the raw rows rule.
- An entity picked before its action is kept in the state of the tab, keyed by field, and cleared when the draft settles or the
  thermostat changes; nothing reaches the draft until an action is chosen. Picking an entity of another domain clears the action, the
  attribute and the value.
- The free fields use the same cleaning as the commands of the underlyings; the row shows an error when an attribute has no value,
  which Versatile Thermostat refuses.

`ha-service-control` was considered for the boiler and rejected for the same reasons as for the commands: its target cannot be hidden
or bound to the chosen entity.

### Cleanup

Once the boiler uses the new controls, `renderCommandControls`, `hasService`, the use of `ha-service-picker`, `parseBoilerService`,
`formatBoilerService` and the texts `config.command.service` and `config.command.attribute` have no caller and are removed.

### Fallback

Without `ha-selector`, or without `hass.services`, a row keeps the plain HTML text input of today, one per underlying, which sends
its text on `change` and never swaps.

### Texts

New keys in `frontend/src/shell-translations.ts` (en, fr, de): the action, the attribute, the value, the warning of an action the
device does not have, the note of a value that is not a state, the error of a space in the value, and the error of a boiler
attribute without a value. `config.command.attribute` and `config.command.service` are removed with the former controls.

## Risks / Trade-offs

- [The names of the actions are those of Home Assistant, not those of the documentation of Versatile Thermostat] → the action id is
  part of the stored command shown in the raw field and in the help, and the option label falls back to the id.
- [A device with no `hvac_modes`, `preset_modes` or `options` attribute, or unavailable, offers an empty list] → the `state` selector
  accepts a custom value, so the value can still be entered.
- [The translations of the services load after the first render] → the labels fall back to the ids, then the tab draws again.
- [Two writers of the same row, the raw field and a stored value refreshed from the server] → the raw set is only cleared when the
  draft settles, so a refresh during editing cannot swap the controls.

## Migration Plan

None: the stored values keep their format. A boiler service without the domain of its action, which Versatile Thermostat refuses,
is shown as raw text and can be entered again. Rollback is a revert of the frontend change.
