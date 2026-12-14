# Proposal

## Why

The `hacs` job of `.github/workflows/ci.yml` ran the HACS action with `ignore: brands`, with a comment saying that the brands check always
fails for a custom integration. A run of the pull request that removes the line shows that this is wrong: the log says
`<Validation brands> completed` and `All (10) checks passed`. The exclusion hides a check that passes, and it would hide a real failure of
that check.

## What Changes

- The HACS action runs with no `ignore:` input: every check of HACS runs, the brands check included.
- The requirement "Marque fournie par l'intégration" is removed from the `continuous-integration` spec.
- The requirement "Validation HACS" states that no check is excluded.
- `scripts/workflows.test.ts` asserts that the HACS action has no `ignore:` line, instead of asserting `ignore: brands`.
- `docs/contributing/ci.md` no longer describes an excluded check.

## Capabilities

### New Capabilities

### Modified Capabilities
- `continuous-integration`: the HACS validation excludes no check.

## Impact

- `.github/workflows/ci.yml`: the `ignore: brands` line and its comment are already removed on this branch.
- `scripts/workflows.test.ts`: the test of the HACS action.
- `docs/contributing/ci.md`: the section "The check of the brands".
- `openspec/specs/continuous-integration/spec.md`: updated when the change is archived.
