# Tasks

## 1. SDK: list controls in the loader and the test harness

- [x] 1.1 In `packages/sdk/src/ha-controls.ts`, remove `ha-md-list-item` from `HA_CONTROLS` and add `ha-list-base` and `ha-list-item-button` as optional controls (`OPTIONAL_CONTROLS`), then verify in `packages/sdk/test/ha-controls.test.ts` that a registry without `ha-md-list-item`, `ha-list-base` and `ha-list-item-button` resolves at once, without waiting for the timeout.
- [x] 1.2 In `packages/sdk/src/testing.ts`, replace `ha-md-list-item` with `ha-list-base` and `ha-list-item-button` in `MOCKED_HA_CONTROLS`, then verify the SDK tests that list the mocked controls pass.
- [x] 1.3 Regenerate `docs/reference/sdk/` with `npm run docs:reference`, update the "For plugin authors" part of `CHANGELOG.md` (Unreleased) with the breaking removal of the `ha-md-list-item` key and the new optional controls, then verify `npm run check:docs` passes.

## 2. Side menu with the Home Assistant list

- [x] 2.1 In `frontend/src/components/side-menu.ts`, replace the `ha-md-list-item` path with one `ha-list-base` per section (labelled by its heading) of `ha-list-item-button` entries with `href`, `class` (`current`, `off`), `aria-current` and the `followLink` click handler, used when both elements are defined, then verify the plain links are still drawn without them.
- [x] 2.2 Style the new entries through the host, documented parts and custom properties only (current entry: accent color, background, 3 px inset bar; `off`: secondary color without extra padding; `::part(headline)` wraps), and remove the `ha-md-list-item` rules, then verify no selector targets the inner structure of `ha-list-item-button`.
- [x] 2.3 In `frontend/src/panel.ts`, make the drawer focus look for `ha-list-item-button` instead of `ha-md-list-item`, then verify the drawer test of `frontend/test/` still focuses the current entry.
- [x] 2.4 Update `frontend/test/side-menu-status.test.ts`: with the mocks, the entries are `ha-list-item-button` in an `ha-list-base` per section, with the status in the `end` slot, the spoken status in the `headline` slot, `href`, the `current` class and `aria-current="page"` on the current entry, the `off` class on the off entries, and a plain click that sends `vtherm-navigate` while a Ctrl click does not; then verify `npm test` passes in the devcontainer.
- [x] 2.5 Update `docs/contributing/code-conventions.md` and `docs/plugins/theming.md` to name `ha-list-base` and `ha-list-item-button` for the menu instead of `ha-md-list-item`, and add a "Changed" line to `CHANGELOG.md` (Unreleased) for the menu, then verify `npm run check:docs` passes.

## 3. Integration checks

- [x] 3.1 Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` and `npm run check:docs` in the devcontainer, and fix only the regressions caused by this change.
- [x] 3.2 On the running HA 2026.11 instance (http://localhost:8123), open a thermostat's configuration directly and check: the entries are `ha-list-item-button`, the current entry is highlighted, an off entry is grey and aligned, a long title wraps with its status visible, a click and Enter open the entry, a Ctrl click opens a new tab; then at 375 px wide check the drawer opens with the focus on the current entry and closes after a choice. Record what was checked.

## Verification record

- 3.1 (devcontainer): `npm test` 1463 passed. The one failure, `frontend/test/diagrams.test.ts`, looks for the Versatile Thermostat
  sources at a path relative to the repository, which a worktree under `.claude/worktrees/` does not have; it is not related to this
  change. `ha-screens.test.ts` needs `--hookTimeout=60000` there because the modules load slowly through the Windows mount.
  `npm run typecheck`, `npm run lint`, `npm run build`, `npm run check:docs` and `npm run test:docs` pass. `check:reference` and
  `check:js` cannot run in the worktree (no `node_modules`, and its `.git` file points to a Windows path); the reference was
  regenerated with `npm run docs:reference`.
- 3.2 (HA 2026.11.0, http://localhost:8123): the running instance loads the panel from the dev server of the main checkout, so
  `side-menu.ts` of this branch was bundled into `config/www` and mounted in place of the live menu of a thermostat, then removed.
  Checked: three `ha-list-base` lists, no fallback links; the current entry in the accent color with the bar and
  `aria-current="page"`; off entries grey and aligned with the others (same headline position); "Synchronisation de la température
  de l'appareil" wraps on two lines at 220 px with its status visible; a click and Enter open the entry through `vtherm-navigate`
  without reloading; the arrow keys move between the entries of a section; at 375 px, the selector of `panel.ts` focuses the
  current entry in the drawer, and choosing an entry closes the drawer. The Ctrl click is covered by the unit test only.

## Workflow follow-up

- Done: rebased on master after the fix of issue #20 (#30) was merged. The `off` entries of the new list keep its rule (secondary color, no extra padding), and its style test checks `ha-list-item-button.off`.
- Archive the change after review and merge.
