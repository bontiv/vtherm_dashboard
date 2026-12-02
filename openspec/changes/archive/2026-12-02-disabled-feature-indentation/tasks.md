# Tasks

## 1. Align the off entries of the menu

- [x] 1.1 In `frontend/src/components/side-menu.ts`, remove `padding-inline-start` from `ha-md-list-item.off` and `padding-left` from `a.off`, keeping only the secondary color rules, and replace "in retreat" by "subdued" in the comments of `isOff` and of the `off` styles; verify with `npm run typecheck` and `npm run lint`
- [x] 1.2 In `frontend/test/side-menu-status.test.ts`, add TypeScript tests that the off and inherited-off entries keep the class `off` and that no rule of `VThermSideMenu.styles` whose selector holds `.off` sets a padding or a margin, and, in the fallback path, that the computed `padding-left` of `a.off` equals the one of an enabled link when happy-dom resolves it; verify with `npm test -- frontend/test/side-menu-status.test.ts`
- [x] 1.3 In `docs/user/dashboard.md` and `docs/plugins/hooks-and-placement.md`, replace "The entry is in retreat" / "and the entry in retreat" by a description of the secondary color, in English, keeping the tables aligned; verify with `npm run check:docs` and `npm run test:docs`
- [x] 1.4 Add an entry under `## [Unreleased]` / `### Fixed` of `CHANGELOG.md`: the entries of the features that are off line up with the other entries of the menu (issue #20); verify the section renders in the Keep a Changelog structure of the file

## 2. Verification

- [x] 2.1 Run `npm test` and `npm run check`, and verify both pass
- [x] 2.2 In the development environment, open the configuration of a thermostat with a feature off and the central configuration, on desktop and in the drawer of a phone width (≤ 700 px), and verify that the off entries line up with the enabled ones and stay in the secondary color, with the current-entry highlight unchanged

## Workflow follow-up

- Archive the change after review, which syncs the requirement "Sections des fonctionnalités éteintes" into `openspec/specs/config-section-status/spec.md`.
