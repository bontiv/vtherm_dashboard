# Design

## Context

See proposal.md, section Why, for the issue. The facts that shape the approach:

- The draft (`ConfigDraft`) keeps only the values that differ from the saved ones, by tab, and `save_config` receives only those
  tabs. The flow driver (`config_flow_driver.py`) walks the menu of the flow in `TAB_ORDER` (`main`, `features` and `type` first) and
  submits only the tabs it receives. A tab sent with no change is still walked: its form gets the suggested values, then the saved ones,
  then the defaults of the form (requirement "Champs non modifiés soumis au config flow").
- Versatile Thermostat recomputes the switches of the features each time a flow opens (`_init_feature_flags`). The window is on only
  with `use_window_central_config`, a sensor or `window_auto_open_threshold`; the motion only with a sensor (or on the central
  configuration); the central boiler only with its two services. The stored `use_*_feature` is not what decides. The menu then
  offers the tab of a feature only if that feature is on.
- The central window form (`STEP_CENTRAL_WINDOW_DATA_SCHEMA`) has defaults for all its fields: 30, 30, 3, 0, 30 and turn off. Going
  through the form once is enough to store them.
- At runtime, a thermostat that inherits the window drops its own window values and takes the central ones
  (`clean_central_config_doublon`). The automatic detection needs an opening threshold above 0, a closing threshold, a maximum
  duration and an action. The sensor needs a delay and an action.
- The page and the status compute the method with `windowMethod(windowValues(values, centralValues))`. While the thermostat inherits,
  `windowValues` replaces the three drop values with the central ones, which are `undefined` when the central configuration has none.

## Goals / Non-Goals

**Goals:**

- A feature turned on from its section is stored the way Versatile Thermostat expects, so that it stays on in the next flow.
- Saving a section whose feature is on always reaches that section of the flow, including for configurations that were saved before
  this change without their values.
- A thermostat that inherits the window is never asked for a sensor it does not need.

**Non-Goals:**

- Changing how Versatile Thermostat decides that a feature is on. The dashboard follows its rules.
- Migrating stored configurations in the background. The repair happens when the administrator saves the section.
- Storing the method of the window as a value: Versatile Thermostat has no such field, and the method stays deduced from the values.
- Changing the `save_config` WebSocket API or the flow driver.

## Decisions

### 1. The payload of a save is built from the draft and the feature definitions, in the session

`ConfigSession.save` builds the tabs to send from `draft.tabChanges()` and a new pure helper of `tab-definitions.ts`, for example
`withFeatureSteps(changes, values, kind)`. For each definition of `TAB_DEFINITIONS` that has a `feature` and is on in the draft:

- if the changes turn the feature on (its key in the step that `featureStepOf` gives), the tab of the feature is added with its
  changes, or with `{}` when it has none, so that the driver walks its form and the flow stores its defaults;
- if the changes touch the tab of the feature, the switch (`{ [feature]: true }`) is added to its features step, merged with the
  changes of that step.

The draft keeps its own changes: what is dirty, what Cancel drops and the saved values do not change. After a successful save, the
session already reads the configuration again, so the values stored by the flow (the defaults) show at once.

*Alternatives:* doing it in the flow driver (it would need the feature definitions, which live in the frontend, and the driver would
guess the intent of the administrator); proposing the defaults into the draft when the switch is turned on (it would make
Cancel drop them and mark fields as changed that the administrator never touched); visiting every tab on every save (slower, and
it would submit forms of features that are off).

### 2. Inherited window without a sensor means "Temperature drop"

`windowMethod` gets the rule: a sensor gives the sensor; otherwise a thermostat that inherits the window (`use_window_central_config`
not `false` while a central configuration exists) gives the drop of temperature; otherwise a threshold gives the drop; otherwise the
sensor. This is what Versatile Thermostat does with such a thermostat: it has no sensor, so only the automatic detection can work. The
rule goes in `windowMethod`, which takes whether the thermostat inherits, and not in `windowValues`, so that the page, the status
(`nativeStatus`) and the insight panels agree.

Choosing "Temperature drop" while inheriting, without a sensor, then changes nothing, which is right: nothing needs saving. Choosing
"Opening sensor" while inheriting asks for the sensor, and the sensor that is then chosen is a change of the draft.

*Alternative:* keeping the own thresholds of the thermostat in `windowValues` when the central ones are empty. Rejected: Versatile
Thermostat ignores them while the thermostat inherits, so the page would show a detection that does not run.

### 3. Incomplete central window is a warning on the thermostat, not a missing value

When the thermostat inherits and the central values lack what the method needs (`window_auto_open_threshold` for the drop;
`window_delay` and `window_action` for the sensor), the window tab of the thermostat shows a warning with a link to the central Window
section. The link reuses the one that the inherited panel already shows. The status of the thermostat does not count these values,
because the administrator cannot fill them in on this page. The text is a new catalog entry of `core_window`
(`scripts/native-texts.ts`, then `npm run catalogs:generate`), in English, French and German.

*Alternative:* counting them as missing on the thermostat. Rejected: the section would stay incomplete with nothing to fill in, which
is the dead end of issue #19.

## Risks / Trade-offs

- [Turning on a feature with a required field now walks its form, so a save without that field is refused (for example motion
  without its sensor)] → This is the expected feedback: the refusal names the field and the section, through the existing errors of
  the draft. Before this change, such a save looked successful while Versatile Thermostat treated the feature as off.
- [The features step is submitted on every save of a feature tab] → Its other switches get the values that the flow suggests, as with
  any unchanged field, so they do not change. A driver test covers a central window save that adds `use_window_feature`.
- [A central window without a threshold stays broken until someone saves its section] → The warning on each inheriting thermostat
  links to that section, and one save repairs it.

## Migration Plan

No data migration. Configurations saved before this change are repaired by the next save of their section. Rollback: revert the
frontend change; stored configurations stay valid for Versatile Thermostat.
