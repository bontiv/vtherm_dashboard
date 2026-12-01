# Proposal

## Why

Issue [#12](https://github.com/bontiv/vtherm_dashboard/issues/12) reports that on a mobile screen the appearance selector hides the top tabs. The selector sits in the right zone of the top bar beside the configuration gear. It does not shrink, and the tabs lose the width they need. The scenario "Narrow screen" of `vtherm-color-theme` ("remains reachable ... adds no horizontal overflow") does not prevent this.

The maintainer asks for the selector to live in the general configuration instead of the top bar. An appearance is a rarely changed preference, so it does not need a permanent place in the navigation.

## What Changes

- **BREAKING (layout):** the top bar no longer carries the appearance selector. The right zone holds the configuration gear only, so the tabs keep the whole width on a narrow screen.
- Add an **Appearance** entry to the group "Paramètres généraux" of the configuration menu. It opens a page with the same two choices as before, "VTherm" (default) and "Home Assistant".
- The Appearance page is a browser preference, not a field of the central configuration entry. It stays reachable and usable when no central configuration exists, and it has no Save or Create action.
- The choice keeps its storage (`window.localStorage`), its default and its immediate repaint with no reload. A user who already chose an appearance keeps it.
- **REMOVED:** the requirement "Appearance selection control" of the `dashboard-panel` spec, added by `vtherm-color-theme`, which placed the control in the top bar.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-panel`: the top bar no longer holds the appearance selection; the Configuration menu gains the Appearance entry.
- `core-config-management`: the general configuration page hosts the Appearance page, outside the central configuration form.

## Impact

- `frontend/src/components/top-bar.ts`: remove the appearance select and its properties, styles and event.
- `frontend/src/panel.ts`: stop passing the appearance properties to the top bar, route the new Appearance page, and keep the handler that stores the choice.
- `frontend/src/native/core-pages.ts` and the configuration menu: a new page with the selector.
- `frontend/src/shell-translations.ts`: title and help text of the page in English, French and German.
- `frontend/test/top-bar.test.ts`, `frontend/test/panel.test.ts`: adjust to the new placement.
- `docs/user/dashboard.md`, `docs/plugins/theming.md`: describe the new location.
- Ordering: this change builds on `vtherm-color-theme`. Archive that change first, then this one.
