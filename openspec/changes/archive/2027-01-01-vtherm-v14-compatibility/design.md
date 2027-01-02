# Design

## Context

See the proposal for motivation and the spec deltas for the behavioral contract.

The dashboard uses one embedded description of VTherm's forms and drives the installed integration's own config flow. Its compatibility gate checks the installed package's numeric release and the configuration entry's major version. The global and per-thermostat boiler widgets currently infer demand from observed equipment activity.

The published VTherm `14.0.0-beta1` tag resolves to `36e2b196b9136fb8159f0d78c00a6190f621c43c`. Its config flow and schema files are identical to the existing `13.0.0-alpha1` test reference, and its configuration version is `2.6`. The beta adds demand-specific climate attributes and can report `hvac_action: null`. Its manifest requires `vtherm_api>=0.15.0`; VTherm `13.0.2` requires `>=0.14.1`, while the dashboard itself declares `>=0.13.1`.

## Goals / Non-Goals

**Goals:**

- Exercise the real config flow and embedded-schema checks independently against VTherm 13 and 14.
- Preserve the distinction between observed equipment activity and eligibility to call the boiler.
- Make beta assumptions traceable to a fixed reference.

**Non-Goals:**

- Changing VTherm's boiler decisions, migrating its configuration or adding new controls.
- Treating VTherm versions outside the verified range as editable.

## Decisions

### Extend the existing version gate

Change `SUPPORTED_VTHERM_VERSIONS` to `>=13.0,<15.0`; retain numeric-release parsing, the supported configuration major, the existing read/write refusal reasons and the schema version `(2, 6)`. Existing beta suffix handling therefore also applies to 14 and excludes 15. This preserves the current contract rather than inventing a beta-specific exception.

The identical source files are evidence that a single description is appropriate for the two pinned references, not a substitute for running schema-drift and real-flow tests against both. Do not regenerate the schema without a verified difference. Retest against the chosen final VTherm 14 release before publishing, because the beta can change.

### Read demand separately from activity

Keep `detailAttributes.activity` and equipment widgets on `is_device_active` and `device_actives`: in VTherm 14 these describe observed activity. Introduce demand-specific readers for `specific_states.is_calling_for_boiler` and `devices_calling_for_boiler` and use them in the detail and global boiler widgets respectively.

When both new fields are absent, fall back to the VTherm 13 activity fields. When either new field is present, validate each new field independently: a malformed or absent required field is unknown, not a reason to fall back to observed activity. An explicit `false` or empty list is authoritative. The global widget keeps the central sensor's `active_device_ids` and count as its source of the devices actually counted; its per-thermostat demand lists only identify their owners. Prefer actual demand claimants for shared devices, deduplicate as today, and keep the unclaimed device-name fallback without inventing a thermostat link.

Attribute capability detection avoids adding a version query to each widget and works with the existing live state updates. Its limitation is that a VTherm 14 state missing both new fields is indistinguishable from a legacy state; the fallback applies only in that case. The real beta normally publishes both fields.

### Handle a null HVAC action explicitly

In the summary reader, keep the existing priority for unavailable and off entities, then classify an explicitly null `hvac_action` as unavailable. Keep existing treatment of other actions and of an absent attribute; do not infer activity from observed valve state. The thermostat tile already permits an unknown action and needs regression verification rather than an invented action.

### Test each VTherm reference in isolation

Keep the standard reference in `external-refs.txt` pinned to VTherm `13.0.2` and add a separate CI integration-test run for `14.0.0-beta1`. The existing fetch script accepts `VERSATILE_THERMOSTAT_REF`; run the jobs in separate clean checkouts so its existing-directory guard cannot silently reuse the wrong reference. The beta job must install a compatible `vtherm_api>=0.15.0` and verify the checked-out tag and installed dependency before running the relevant real-VTherm schema, flow, preset and WebSocket tests. The 13 job must also use an API satisfying VTherm 13's manifest. Missing external sources must fail these CI jobs rather than producing a successful all-skipped run.

The dashboard minimum need not automatically equal VTherm's higher minimum: Home Assistant resolves both requirements. Keep `>=0.13.1` only if tests confirm that the dashboard itself still supports it and its manifest and runtime constant remain aligned; otherwise raise both together and document the reason. A single beta-only integration run would leave the explicitly retained 13 support unverified.

## Risks / Trade-offs

- **Beta drift** → Pin the tested release and recheck the final release, including schema and runtime behavior, before publication.
- **Legacy fallback hides incomplete 14 data** → Treat partially present or malformed demand attributes as unknown; document the both-absent ambiguity.
- **Shared underlying devices can be misattributed** → Test competing claimants and prioritize the demand list rather than observed activity.
- **An unknown HVAC action is grouped with unavailable** → This is a summary classification only; do not change the actual climate entity state.
- **Dependency resolution differs from production** → Verify the installed API and run both real integration versions in isolated jobs.

## Migration Plan

No persisted data migration is required. Deploy the dashboard update after both reference runs pass. Rolling back restores the older display behavior and makes VTherm 14 configuration read-only again; it does not revert changes already saved through VTherm.
