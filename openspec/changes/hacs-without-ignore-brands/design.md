# Design

## Decision: no exclusion at all

The test of `scripts/workflows.test.ts` asserts that the HACS action has no `ignore:` line, rather than only that `brands` is not ignored.
A future exclusion of any check then has to change the test and the spec on purpose, which is the intent of the removed requirement
("no other check is excluded without justification"), made stricter.

## Evidence

The run of pull request #69 (branch `test/hacs-without-ignore-brands`) passes the `hacs` job without `ignore`: `<Validation brands> completed`,
`All (10) checks passed`.
