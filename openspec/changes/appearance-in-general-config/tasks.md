# Tasks

## 1. Appearance page

- [ ] 1.1 Add a page in `frontend/src/native/core-pages.ts` that shows the two appearances, marks the active one in text and sends the existing `vtherm-appearance-select` event, then verify with a test in `frontend/test/panel.test.ts`.
- [ ] 1.2 Add the Appearance entry to the group "Paramètres généraux" of the configuration menu and a direct-link route in `frontend/src/panel.ts`, then verify the menu and route tests pass.
- [ ] 1.3 Add the title, label and help text of the page to the English, French and German catalogs, then verify `npm run check:completeness` passes.

## 2. Top bar

- [ ] 2.1 Remove the appearance select, its properties, styles and event from `frontend/src/components/top-bar.ts`, and stop passing them from `frontend/src/panel.ts`, then verify `frontend/test/top-bar.test.ts` passes.
- [ ] 2.2 Verify at 360 px that the tabs keep the width between the Home Assistant menu button and the gear, and add a test that the right zone holds the gear only.

## 3. Behavior kept

- [ ] 3.1 Verify the storage key, the default appearance and the repaint without reload are unchanged, and that a stored choice is kept after the update.
- [ ] 3.2 Verify the page works with no central configuration and writes no configuration entry.

## 4. Documentation and verification

- [ ] 4.1 Update `docs/user/dashboard.md` and `docs/plugins/theming.md` with the new location, then verify `npm run check:docs` passes.
- [ ] 4.2 Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run check:docs` and `npm run check:completeness`, then fix only the regressions caused by this change.

## Workflow follow-up

- Archive `vtherm-color-theme` first, then this change; the requirement it supersedes lives in that change.
