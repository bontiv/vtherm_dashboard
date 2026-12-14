# Tasks

## 1. Workflow and test

- [x] 1.1 Confirm that `.github/workflows/ci.yml` has no `ignore:` input and no comment about the brands in the `hacs` job (already done on this branch)
- [x] 1.2 In `scripts/workflows.test.ts`, replace the test "ignores only the check of the brands in the HACS action, and says why" by a test that the HACS action step has no `ignore:` line; verify `npx vitest run scripts/workflows.test.ts` passes

## 2. Documentation

- [x] 2.1 In `docs/contributing/ci.md`, replace the section "The check of the brands" by a statement that no HACS check is ignored and that a failure on a repository setting (description, topics, issues) is fixed on GitHub; verify `npm run check:docs` passes

## 3. Integration checks

- [x] 3.1 Run `npm test` and `npm run check` and verify they pass

## Workflow follow-up

- Archive the change after review, then verify the archived `continuous-integration` spec.
