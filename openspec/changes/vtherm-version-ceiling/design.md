# Design

## Context

See `proposal.md` - Why. Two guards decide whether a configuration is editable
(`read_only_reason`, `vtherm_config.py`): the configuration major of the entry against
`SUPPORTED_CONFIG_MAJOR`, and the installed package version against
`_SUPPORTED_VTHERM_CONSTRAINT`, parsed once at import from `SUPPORTED_VTHERM_VERSIONS`. The package
version is read from the VTherm integration manifest and normalised by `parse_vtherm_version`,
which keeps only the leading numeric release.

## Goals / Non-Goals

**Goals**

- Unlock the whole 12.x line with a one-value change.
- Keep the rule in its current shape: a floor plus the next excluded major.
- Keep the published surface identical: same constant name, same string format, same
  `supported_vtherm_versions` field.

**Non-Goals**

- No rewrite of the compatibility requirement: it already speaks of "the verified range" without
  naming its bounds, so moving the ceiling is not a behavioural change at spec level.
- No change to the configuration-major guard, the reason codes, or the frontend.
- No change to `shared/version-constraints.json`, which is the plugin `dashboard_version` contract.

## Decisions

### Increment the ceiling rather than drop it

`SUPPORTED_VTHERM_VERSIONS` becomes `">=10.6.6,<13.0"`. The range form is kept because it expresses
the intent the maintainer wants: a verified line, with anything above it explicitly out of scope. It
also keeps the diff to one value and one docstring, and leaves the WebSocket field, its type and its
documentation untouched. `version_constraints.parse_constraint` requires at least `major.minor`, so
`<13.0` is how `<13` is written; this is the same convention as the current `<12.0`.

### No logic change

`read_only_reason` already evaluates whatever constraint the constant holds, so nothing in
`vtherm_config.py` needs to move. The suffix-tolerant extraction stays for the same reason as
before: it is what makes `12.0.0-beta1`, `12.0.0.beta1` and `12.0.0b1` normalise to `12.0.0` and sit
above the floor. Verified behaviour of the new expression:

```
10.6.5        -> False      (below the floor)
10.6.6        -> True
11.0.0        -> True
12.0.0-beta2  -> True       (normalised to 12.0.0)
12.9.9        -> True
13.0.0-beta1  -> False      (normalised to 13.0.0, the excluded major)
13.0.0        -> False
14.0.0        -> False
```

### Accept that a pre-release of the next major is locked

Because the normalisation drops the suffix, `13.0.0-beta1` is treated as `13.0.0` and excluded. This
is deliberate: the rule says "the verified line is 12.x", and a pre-release of the next major is the
moment the configuration can migrate. The consequence is worth stating in the tests, since a user
reported exactly this shape of surprise with `12.0.0-beta2`; the answer here is the maintenance
procedure, which raises the ceiling when the next major is verified.

### Align `MIN_VTHERM_API_VERSION` through a manifest-reading test

The constant becomes `"0.13.1"` to match `manifest.json`. Raising it creates no new restart prompt:
every VTherm release from `10.6.5` already requires `vtherm_api>=0.13.1`, and the surface the
dashboard uses is identical from `0.11.0` through `0.14.1`, so no supported installation changes
outcome. `0.14.1` is not required because the dashboard uses nothing that appeared in it.

The invariant test reads `manifest.json` and compares the `vtherm_api` requirement with the constant,
in the same spirit as the existing cross-check of `SUPPORTED_CONFIG_VERSION` against the pinned
VTherm checkout. A test hard-coding both values would pass while both drift; the manifest must be
read.

## Risks / Trade-offs

- **The ceiling lags one release behind again** → the failure mode is a read-only dashboard, not
  data loss; mitigation is the documented maintenance step plus a test that names the constant.
- **A pre-release of the next major is locked** → accepted and intentional; documented here and
  asserted in the rule table so the behaviour is visible rather than surprising.
- **Upstream changes behaviour without bumping the configuration major** → structurally caught when
  a flow tab disappears (`tab_unavailable`) or a field is no longer asked for
  (`field_not_applicable`); `tests/test_schema_drift.py` compares the embedded schema with the
  pinned checkout, so the sentinel moves when the reference moves.
- **The invariant test is satisfied by raising both values blindly** → its failure message names
  both values, so the intent stays visible where it fails.

## Migration Plan

Existing installations need nothing: the constant is read at import, no entry is migrated, and no
reason code changes. A user locked out by the previous ceiling becomes editable after updating the
dashboard, without restarting VTherm or reloading the configuration entry. Rollback is restoring the
previous constant value and its documentation, with no data consequence.

## Open Questions

None.
