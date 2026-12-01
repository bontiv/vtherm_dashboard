# Proposal

## Why

The version lock of the dashboard is described as "the configuration cannot be edited when its version
is not the one the embedded schema describes". The preset temperatures are read and written as
`number.*` entities that Versatile Thermostat exposes, outside the configuration entry: they carry no
configuration version, so there is nothing for a version rule to compare them against. The specs say
the presets sit "outside the config flow" but never say they are outside the version lock as well,
which leaves the question open every time the lock is read or changed.

Recording the boundary explicitly settles it: no future change will add a version check to the preset
write path, and no reader will mistake the lock for a blanket "read-only" rule over every write.

## What Changes

- Add one requirement to `core-config-management` stating that the version lock applies to the
  configuration schema only, that the preset temperatures carry no configuration version and are
  therefore subject to no version check of their own, and that their write is carried by the save
  command like the configuration tabs.

**No implementation.** The current code already behaves this way: `presets.py` holds no version
check, and `ws_save_config` applies the presets after the writer has accepted the tabs. This change
records an existing, verified boundary rather than changing behaviour. **BREAKING**: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-config-management`: a new requirement, "Presets hors du verrou de version", states the scope
  of the version lock. The adjacent requirement "Températures de preset hors config flow" and the
  lock requirement "Compatibilité avec la version de Versatile Thermostat" are left untouched.

## Impact

- Specification only: `openspec/specs/core-config-management/spec.md` gains one requirement.
- No code, API, dependency or documentation change. `custom_components/vtherm_dashboard/presets.py`
  and the `vtherm_dashboard/save_config` command keep their behaviour; the change is the record of
  why they have no version check and must not gain one.
- Resolves the residual question left open by the archived changes `vtherm-11-schema-refresh` and
  `vtherm-package-version-compat`, whose artifacts deferred "the preset write path that never
  consults `read_only_reason`" to a separate change.
