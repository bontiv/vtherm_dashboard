# Proposal

## Why

Some settings of a thermostat are entered as parallel lists that the user has to keep aligned with the underlyings by hand
(issue #34). Over a climate with valve regulation, the opening entities must be added in the order of the underlying devices, and
the closing entities in the same order again. With the synchronization of the device temperature, the synchronization entities
must also follow that order. The minimum and maximum openings of each valve, for a thermostat over a climate or over a valve, are
typed as text with the values separated by commas. That is error-prone where the comma is the decimal separator, as in France:
"5,5" reads as one value to the user and as two values to Versatile Thermostat.

## What Changes

- The valve regulation tab of a thermostat over a climate shows **one card per underlying device**, titled with the device. Each
  card holds its opening entity (required), its closing entity (optional) and its minimum and maximum opening as integer number
  fields in %.
- The underlyings tab of a thermostat over a valve shows the minimum and maximum opening of each valve in one card per valve, after
  the list of valves, instead of the two comma-separated text fields.
- The tab of the synchronization of the device temperature shows one card per underlying climate with its synchronization entity.
  The option "Apply offset calibration" stays a single switch for all devices, and the label of the entity of each card follows it
  (calibration offset entity, or entity that takes an outside temperature).
- The opening threshold and the maximum closing stay single values shared by all the valves: they are global settings of the tab,
  not per-device values.
- What the draft stores keeps the format of Versatile Thermostat: entity lists in the order of the underlyings, and
  `min_opening_degrees` / `max_opening_degrees` as comma-separated integers. The dashboard writes these values itself, so the user
  never types a separator.
- No list saved to Versatile Thermostat has an empty position. A card left empty between filled ones gets the default value of
  Versatile Thermostat (0 for the minimum, the maximum of the valve for the maximum). A card without its required entity (opening,
  synchronization) makes the section incomplete and the save is refused. Closing entities are either set on every card or on none:
  if only some are set, the dashboard reports an error and the section is incomplete.
- A stored value that the cards cannot read (not integers, more values than devices) is shown as it is and is not lost or rewritten,
  as is already the case for the commands of a switch.
- Each valve card shows its own valve curve diagram, drawn with the openings of that valve and the shared settings. The diagram
  becomes a step line: the opening sent to the valve moves in steps as wide as the regulation threshold, and stays closed below the
  opening threshold raised to the regulation threshold, as Versatile Thermostat does. The help of the regulation threshold of a
  thermostat that drives a valve shows this diagram instead of the one in degrees.
- The regulation threshold (`auto_regulation_dtemp`) is added to the shared settings of the valve regulation tab of a thermostat
  over a climate, in %, and stays in the underlyings tab, where Versatile Thermostat asks for it. Both fields edit the same value,
  which is still saved with the underlyings.
- The help texts and the errors of these fields no longer talk about commas or about the order of the devices.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ha-native-controls`: new requirements for the settings entered per underlying device (valves and synchronization entities),
  like the commands of a switch.
- `core-native-plugins`: the `core_valve_regulation` tab, the `core_sync_temp` tab and the type tab of a thermostat over a valve
  describe their per-device cards instead of lists of values, and the valve regulation tab shows the regulation threshold among its
  shared settings.
- `config-section-status`: a section with per-device cards counts one missing value per card without its required entity, and the
  valve regulation is incomplete when only some cards have a closing entity.
- `field-help`: the `valve_curve` diagram is shown in each valve card, as a step line that includes the regulation threshold, and
  is the diagram of the regulation threshold of a thermostat that drives a valve.

## Impact

- Frontend: `frontend/src/native/native-tab.ts` (new per-device rendering, modelled on `renderCommands`), a new module next to
  `frontend/src/native/commands.ts` that splits and joins the per-device values, `frontend/src/native/fields.ts` (missing values),
  `frontend/src/components/diagrams/regulation.ts` (step line), `frontend/src/native/field-diagrams.ts` (no valve group, diagram of
  the regulation threshold), `frontend/src/native/tab-definitions.ts` (regulation threshold shown in the valve regulation tab and
  saved with the underlyings), and the generated catalogs
  `frontend/src/native/catalogs/core_valve_regulation.ts`, `core_sync_temp.ts`, `core.ts` and `errors.ts` (en, fr, de).
- Generated texts: `scripts/native-texts.ts`, then `npm run catalogs:generate`.
- Backend: `custom_components/vtherm_dashboard/config_flow_driver.py` refuses an entity list with an empty position before it calls
  the flow of Versatile Thermostat, whose count checks would otherwise let it through.
- No change in Versatile Thermostat, in the WebSocket API or in the SDK. The stored configuration keeps its format, so existing
  thermostats need no migration.
- Docs: `docs/user/configuration.md` (Underlyings, Valve regulation and Synchronize device temperature sections) and
  `docs/contributing/config-flow-driver.md`.
