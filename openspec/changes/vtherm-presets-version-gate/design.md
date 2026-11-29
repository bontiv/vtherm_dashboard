# Design

## Context

See `proposal.md` — Why. The version lock lives in one function, `read_only_reason(entry,
vtherm_major)` in `custom_components/vtherm_dashboard/vtherm_config.py`, which compares the entry's
configuration major version and the installed Versatile Thermostat major version against the two
declared constants. It takes a config entry, so it can only speak about configuration entries.

The preset temperatures are not configuration entries. `presets.py` finds them in the entity
registry through the `_preset_` unique-id marker and changes them with `number.set_value`. There is
no version to hand to `read_only_reason`, which is why the archived change `vtherm-11-schema-refresh`
recorded the preset path as "a second write path that never consults `read_only_reason`" and offered
it as its own change.

What that recorded gap did not say is whether the missing check is a defect or the correct boundary.
The two write paths meet in one command: `ws_save_config` calls `FlowConfigWriter.async_update`
first and applies the presets only when that result is `ok`. `async_update` checks
`read_only_reason` before it looks at whether `changes` is empty, so a save carrying only presets on
a read-only entry is refused today.

## Goals / Non-Goals

**Goals:**

- Record the boundary in the specification: the version lock covers the schema-described
  configuration, and preset temperatures are outside it.
- Keep the requirement testable without adding code: each scenario states an observable outcome of
  the existing command.

**Non-Goals:**

- Adding a version check to the preset path, or moving `read_only_reason` into `presets.py`.
- Changing the front-end: the configuration card is already rendered `inert` when the open
  configuration is read-only, so the preset table cannot be edited in that state.
- Rewording the adjacent requirement "Températures de preset hors config flow" or the lock
  requirement itself.

## Decisions

**State the boundary as an ADDED requirement, not a MODIFIED one.** The adjacent requirement
describes where the preset temperatures live; the lock requirement describes when a configuration may
be edited. Neither says what happens to a preset when the lock is engaged. A new requirement adds
that statement without touching text two archived changes just settled.

**Say "no version check of its own" rather than "bypasses the lock".** A preset has no configuration
version at all, so a check would have nothing to compare. Describing the absence of a check as a
bypass would suggest a rule that is being skipped, and invite someone to close it.

**Attribute the read-only outcome to the save command.** The scenario that matters to a user is "a
preset is not applied when the configuration is read-only". The requirement says this happens because
the configuration save refused, not because the preset has its own rule. That keeps the causal chain
in the spec, so a future reader does not add a second gate to explain the first.

## Risks / Trade-offs

- **[A reader takes the requirement as permission to skip validation on presets]** → The
  requirement names the reason: the save command still decides. Presets keep their own refusals
  (`unknown_preset`, `out_of_range`, `preset_not_applied`), which the spec already records separately.
- **[The boundary drifts if the preset path ever gains its own versioned schema]** → The requirement
  is a statement about the present design; a future versioned preset format would make it a
  `MODIFIED` delta, which is the normal way a spec changes.
