# Design

## Context

`SUPPORTED_VTHERM_MAJOR = 11` (`const.py`) is compared with `async_vtherm_major()`
(`vtherm_config.py`), which calls `parse_version(...).major` and returns `None` on
`VersionConstraintError`. `read_only_reason()` locks the entry when the result differs from 11 or is
`None`. The same value is published as `supported_vtherm_major` by `ws_list_thermostats`. The
configuration schema is guarded separately by `SUPPORTED_CONFIG_MAJOR`; that guard is unchanged.

## Goals / Non-Goals

**Goals:**
- One declared range of supported Versatile Thermostat versions, easy to widen at each release.
- Pre-releases and unusual suffixes never lock the UI.

**Non-Goals:**
- No change to the configuration-version check or to the `config_version_newer` reason code.
- No per-version behaviour or per-version schema. A range only says "verified to work".

## Decisions

1. **Declare a PEP 440 specifier string**, `SUPPORTED_VTHERM_VERSIONS = ">=10.6.6,<12"`, parsed with
   `packaging.specifiers.SpecifierSet`. Alternatives: two constants (min and max) are less readable and
   hard to extend; a list of majors cannot express the 10.6.6 floor. `packaging` ships with Home
   Assistant, so no new dependency is added (to confirm in the first task).
2. **Reduce the installed version to its numeric release before matching.** Extract the leading
   `\d+(\.\d+){0,2}` with a regular expression, pad to three numbers, and test that `Version`.
   Rationale: it handles `11.0.0.beta1`, `11.0.0b1`, `11.2.3-rc1` and `v11.0.0` the same way, and
   never raises on a suffix. Alternative: `SpecifierSet(prereleases=True)` on the parsed version only
   fixes valid PEP 440 spellings, not `.beta1`.
3. **A pre-release counts as its final release.** `10.6.6.beta1` is accepted as `10.6.6`. The floor is
   a tested lower bound; accepting a pre-release of the floor is the lenient choice the issue asks for.
4. **Keep `supported_vtherm_major`** (highest allowed major, `11` here) and add
   `supported_vtherm_versions` (the specifier string). Old clients keep working.
5. **Rename `async_vtherm_major` to a function that returns the parsed release** (or `None`), and
   make `read_only_reason` take it. Keep the reason code `config_version_newer`; the message already
   says "not a version this dashboard can edit".
6. **Single place for the upper bound.** `<12` is written once; `supported_vtherm_major` is derived
   from it, so the two can never disagree.

## Risks / Trade-offs

- [Versions 10.6.6 to 10.x differ from the embedded schema] → The schema guard
  (`SUPPORTED_CONFIG_MAJOR`) still locks entries of another configuration major. Check which
  configuration version 10.6.6 writes before choosing the floor.
- [A pre-release of a supported version may behave differently] → Accepted; the lock was too strict,
  and the user can still use the Home Assistant screens.
- [Frontend still shows a single major somewhere] → Search `supported_vtherm_major` in the frontend
  and keep the message wording unchanged.

## Open Questions

- Is `10.6.6` the right floor? It comes from the request and has not been checked against the 10.x
  configuration schema. It only changes the constant, not the specs.
