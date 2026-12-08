# Design

## Context

See proposal.md - Why. The native tabs are drawn by one generic element, `NativeTabElement` in `frontend/src/native/native-tab.ts`,
from the field schemas generated from Versatile Thermostat (`shared/vtherm-config-schemas.json`). The per-device fields arrive there
as plain fields: multiple entity pickers and two `string` fields for the openings (`STEP_VALVE_REGULATION` over a climate,
`build_step_thermostat_valve_schema` over a valve, `STEP_SYNC_DEVICE_INTERNAL_TEMP` with `sync_with_calibration` and
`sync_entity_ids`).

One field is already drawn per underlying: the commands of a switch (`renderCommands`, with `commandsByUnderlying` and
`storedCommands` in `frontend/src/native/commands.ts`). It reads `underlying_entity_ids`, shows one row per underlying (more rows when
more values are stored), and joins the rows back into the list that Versatile Thermostat expects.

What Versatile Thermostat checks (`config_flow.py`, `_validate_valve_control_parameters` and `check_valve_regulation_nb_entities`):

- as many opening entities as underlyings; closing entities: none, or one per underlying;
- `min_opening_degrees` / `max_opening_degrees`: `int(x.strip())` on each item of `split(",")`, so a hole (`20,,30`) or a decimal is
  refused; lists may be shorter than the valves, the missing items default to 0 and to the `max` attribute of the valve entity;
  no more items than valves; max > 0, max ≤ the `max` attribute of the valve, max > min for each valve;
- as many synchronization entities as underlyings (`check_sync_device_internal_temp_nb_entities`), refused with
  `sync_device_internal_temp_nb_entities_incorrect` on `base`;
- the entity checks skip `None`, so a list `[a, None]` passes the count checks. The voluptuous selector would probably reject it,
  but with an error code that the dashboard cannot explain.

The `valve_curve` diagram reads the first item of each list (`parseValue` in `frontend/src/components/diagrams/model.ts`) and is
shown as a group tile next to the four valve fields (`GROUP_DIAGRAMS` in `frontend/src/native/field-diagrams.ts`).

The regulation threshold `auto_regulation_dtemp` is asked by the underlyings step (`type`) of Versatile Thermostat, for a climate as
for a valve. When a valve is driven (over a valve, or over a climate in valve regulation), it is a percent of opening and acts in
`valve_command.py` (`_retain_valve_open_percent`): an asked opening below it becomes 0, and an asked opening that differs from the
retained one by less than it is ignored (except to close). The asked opening therefore moves in steps of at least this value, and
the opening curve of each valve (`opening_degree_algorithm.py`) is applied to the retained value. Versatile Thermostat also raises
the opening threshold to the regulation threshold (`async_step_type`, `async_step_valve_regulation`, `thermostat_climate_valve.py`).
Today, the help of this field shows `send_threshold`, which draws degrees over time, even for a valve.

## Goals / Non-Goals

**Goals:**

- One rendering of the per-device cards, shared by the valve regulation tab (over a climate), the underlyings tab (over a valve)
  and the tab of the synchronization of the device temperature.
- The split and join rules live in a pure module, tested on their own, like `commands.ts`.
- The stored format and the server error codes do not change.

**Non-Goals:**

- The commands of a switch keep their own rendering (`renderCommands`): they already show one row per underlying.
- Any change in Versatile Thermostat, or a new field type in the SDK for third-party plugins.
- Client-side checks that duplicate the server (max ≤ valve max, max > min): the server stays the judge, its errors are shown.

## Decisions

### A grouped "per-device" block, not separate fields

The tab draws the per-device fields as one block (`data-key` of the group) after the global fields: one `ha-card`-like inner card
per underlying, with the device name (entity rendering already used by `renderCommands`) and its controls. The keys handled by the
block are taken out of the generic field list when the tab shows the block, so they are not drawn twice. The shared fields of the
tab (proportional function, regulation threshold, opening threshold, maximum closing, `sync_with_calibration`) stay generic fields
before the block.

Alternative considered: keep each key as its own field and draw it per underlying (four lists of rows, as the commands do). Rejected:
the user would still match rows across four lists, which is what the issue complains about.

The block is declared in one table of grouped keys per tab:

| Tab | Keys of each card |
| --- | --- |
| `valve_regulation` | `opening_degree_entity_ids` (required), `closing_degree_entity_ids` (all or none), `min_opening_degrees`, `max_opening_degrees` |
| `type` over a valve | `min_opening_degrees`, `max_opening_degrees` |
| `sync_device_internal_temp` | `sync_entity_ids` (required) |

Each entry gives the kind of each key (entity or opening), whether it is required, all-or-none or optional, and the error code of
an entity list with a hole. The cards and the missing values are computed from this table only.

### The synchronization entity follows the calibration option

The label and hint of `sync_entity_ids` in a card depend on `sync_with_calibration` in the draft: two pairs of keys in the catalog
(calibration offset entity, entity that takes an outside temperature), chosen at render time. The entity selector keeps the domains
of the schema (`number`, `input_number`): Versatile Thermostat does not tell the two kinds of entities apart either.

### Pure split/join module `underlying-values.ts`

Next to `commands.ts`, it provides:

- `entitiesByUnderlying(value, count)` / `storedEntities(list)`: positional list, `null` for an empty card; all empty → `[]` (the
  closing list is then omitted, as Versatile Thermostat expects when there are none).
- `degreesByUnderlying(value, count)`: parses the comma string into `number | undefined` per card, or returns `undefined` when the
  string cannot be read (decimal, text) → the block shows the raw text field for that key (spec "cannot be read").
- `storedDegrees(values, defaults)`: trims trailing empty cards, fills a hole with its default (0 for the minimum; the `max`
  attribute of the valve entity from `hass.states`, else 100, for the maximum), joins with `,`; all empty → `""`.

Alternative considered: store a hole as an empty item and let the server refuse it. Rejected: the error would say "comma separated
list expected", which the user cannot fix since they never typed a comma.

### Which entity is "the valve" for the maximum default

Over a valve, the valve of card *i* is `underlying_entity_ids[i]`. Over a climate, it is the opening entity of card *i*. If it is
not set or unknown, the default is 100.

### The driver refuses entity lists with holes

`config_flow_driver.py` checks, before driving the flow, every change of `opening_degree_entity_ids`,
`closing_degree_entity_ids` and `sync_entity_ids`: a list that contains `None` or an empty string gives `FieldError(tab, key, code)`
and the flow is not started, with `valve_regulation_nb_entities_incorrect` for the valve entities and
`sync_device_internal_temp_nb_entities_incorrect` for the synchronization entities. This covers "required entity missing on a
card" and "closing entities on some cards only", with error texts that already exist in the three catalogs.

Alternative considered: refuse the save in the frontend only. Rejected: the driver is the only writer (see its docstring), and
Versatile Thermostat's own count check lets `None` through.

### Missing values of the section

`missingRequired` (`frontend/src/native/fields.ts`) counts a required field once. For a key of the table of grouped keys, it
counts one missing value per card without a required entity and, for an all-or-none key that is partly set, one per card without
one (spec `config-section-status`). The count comes from the same `underlying-values.ts` functions.

### One valve curve per card

Each valve card draws the `valve_curve` tile next to its opening fields (under them on a phone). The card builds the diagram
context from the effective values of the draft, with `min_opening_degrees` and `max_opening_degrees` replaced by the single values
of that card, so `parseValue` and the diagram keep reading "the first item". The valve group is removed from `GROUP_DIAGRAMS`, so
no tile is drawn next to the shared fields. The highlight still follows the focused field: a focus in a shared field highlights
its element in every card.

Alternative considered: one diagram for the focused card. Rejected by the user: each valve must show its own curve.

### The valve curve becomes a step line

`valve_curve` gets the key `auto_regulation_dtemp` (bounds 0 to 100, example 10). It draws, against the asked opening:

- the continuous curve of `valveOpening` as context (dashed), with the opening threshold raised to the regulation threshold;
- the step line actually sent (main line): for a request that rises from 0, the retained asked value is `0` below the regulation
  threshold, then `floor(asked / dtemp) × dtemp` (`retainedOpening`), as `_retain_valve_open_percent` lets through only changes of at
  least `dtemp`; the sent opening is `valveOpening(retained)`, which stays closed while the retained value is under the raised
  opening threshold. With a regulation threshold of 0, the step line is the continuous curve.

The steps illustrate a rising request, which is how the threshold reads best; the caption says that a change smaller than the
regulation threshold is not sent, in both directions, except to close. The pure step computation goes in `regulation.ts` next to
`valveOpening`, and is tested on its own.

`diagramOfField("auto_regulation_dtemp", values)` returns `valve_curve` when the thermostat drives a valve (over a valve, or over a
climate with `auto_regulation_valve`), and `send_threshold` otherwise. In a help panel outside a card, the diagram uses the values
of the first valve.

### The regulation threshold in the shared settings of the valve regulation tab

The valve regulation tab gets `auto_regulation_dtemp` as a shared field, before the cards, with the unit % (the schema field is
taken from `STEP_THERMOSTAT_CLIMATE`). The tab layout gains a list of borrowed fields: a field shown in this tab but saved in another
step of the flow. The tab proposes a change of a borrowed field under the tab that holds it (`type`), as the switch of a feature is
already proposed under its feature step (`featureStepOf`). So the draft has a single value, the save sends it with the underlyings
step, and a server error on it, reported for the tab `type`, is shown on the field in both tabs.

The unit of `auto_regulation_dtemp` in the underlyings tab of a thermostat over a climate follows the regulation mode: % with
valve regulation, ° otherwise.

Alternative considered: send `auto_regulation_dtemp` in the `valve_regulation` step. Rejected: Versatile Thermostat does not ask it
there, and the driver refuses a field that the form did not ask (`ERROR_NOT_APPLICABLE`).

### Texts

The catalogs are generated (`npm run catalogs:generate`) from the translations of Versatile Thermostat and from
`scripts/native-texts.ts`. The `hint.*` and `info.*` texts of the five per-device keys are rewritten there for one device ("Opening as
soon as this valve opens, in %"), in en, fr and de, and `info.sync_entity_ids` no longer asks for the order of the devices. The `help.*` texts come from Versatile Thermostat and talk about commas: since `helper`
prefers `hint.*`, they only appear in the help panel, where `info.*` replaces them when it exists; if one still shows, it is
overridden in `scripts/native-texts.ts`. New keys are added for the card title fallback ("Device 2"), the extra card without device, the empty
state (no underlying yet) and the closing rule. The error `min_opening_degrees_format` keeps its text: it can still come from a value
typed in the raw text field.

## Risks / Trade-offs

- [A hole filled with a default changes what the user sees after a save: an empty card shows 0 next time] → acceptable, it is the
  value Versatile Thermostat applies anyway; the hint of the field says so.
- [The `max` attribute of a valve is read from the state when the draft is written; it can change later] → the server checks the
  max again at save time with the live state, so the worst case is a refused save with a clear error.
- [One diagram per card makes a long tab with many valves] → the diagram is a compact tile of the card, and on a wide screen it sits
  next to the fields of the card rather than under them.
- [The step line shows a rising request only; real requests also fall] → the caption states the rule in both directions, and the
  closing exception, in words.
- [The same field in two tabs can confuse when one is saved and the other is not] → both read and write the one value of the draft,
  so they never differ.
- [Generic field rendering and the new block can disagree on which keys are shown] → one table of grouped keys, tested for every
  thermostat type, both regulation modes and the synchronization on and off (the existing loop over types × regulation modes in
  the `tab-definitions.ts` tests).
- [`sync_with_calibration` and `sync_entity_ids` live in the step `sync_device_internal_temp`, but the switch of the feature lives in
  the underlyings tab] → unchanged: the block only replaces how `sync_entity_ids` is drawn, not where the draft saves it.

## Migration Plan

None: the stored values keep their format. A thermostat saved before this change is read by the cards; a value the cards cannot
read stays in a text field until the user changes it. Rollback is a revert of the frontend and of the driver check.
