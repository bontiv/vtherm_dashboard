# Tasks

## 1. Palette foundation

- [x] 1.1 Add a `frontend/src/components/appearance.ts` module that declares the VTherm palette as `--vtherm-*` custom properties for both appearances, then verify `frontend/test/theme.test.ts` still rejects literal colors in every other component.
- [x] 1.2 Keep every accent, surface and semantic token of `surface-styles.ts` readable through the palette by adding the VTherm token names beside the Home Assistant ones, then verify `frontend/test/surface-styles.test.ts` passes.

## 2. Appearance selection

- [x] 2.1 Add the appearance control next to the configuration entry of the top bar with a translated label and an accessible name, then verify `frontend/test/top-bar.test.ts` and `frontend/test/panel.test.ts` pass.
- [x] 2.2 Store the choice in `window.localStorage` with the tolerant pattern already used for the thermostat grouping, fall back to the VTherm appearance on any storage error, and reflect the choice on the panel host, then verify a reload keeps the choice.
- [x] 2.3 Add the translated strings of the control and of both appearance names to the English, French and German catalogs, then verify `npm run check:completeness` passes.

## 3. Thermostat tile states

- [x] 3.1 Extend the tile state of `frontend/src/components/thermostat-list.ts` to expose the mode and a derived visual state, then verify `frontend/test/thermostat-list.test.ts` passes.
- [x] 3.2 Give heating, cooling, idle, off and unavailable distinct surface, accent and dot treatments, keeping the existing action text, preset and alert icon, then verify no state relies on color alone.

## 4. Palette application

- [x] 4.1 Apply the palette tokens to the overview widgets, gauges, bars, value rows and state icons in both appearances, then verify `frontend/test/overview-components.test.ts` and `frontend/test/native-widgets.test.ts` pass.
- [x] 4.2 Apply the palette tokens to the native configuration cards, advanced-settings panels and field states, then verify `frontend/test/native-tabs.test.ts` and `frontend/test/config-form-layout.test.ts` pass.
- [x] 4.3 Verify that a change of appearance repaints without a reload and leaves the widget grid geometry unchanged, then verify `frontend/test/widgets.test.ts` passes.

## 5. Guard, documentation and verification

- [x] 5.1 Narrow the literal-color exception of `frontend/test/theme.test.ts` to the palette module and assert in its own test that no other file may hold a literal color.
- [x] 5.2 Document the appearance control, the default and the meaning of the thermostat tile states in `docs/user/dashboard.md`, then verify `npm run check:docs` passes.
- [x] 5.3 Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run check:docs` and `npm run check:completeness`, then fix only the regressions caused by this change.
- [x] 5.4 Review the result in a Home Assistant light theme and in a dark theme, in both appearances, then record what was checked.

### 5.4 Verification record

No Home Assistant instance was reachable from this session, so the light and the dark theme were checked by computing the WCAG 2.1
contrast ratios of the palette instead of by eye. The computation models the two Home Assistant defaults: a white card
`#ffffff` with the text `#212121`, and a dark card `#1c1c1c` with the text `#e1e1e1`. The tint of a tile is what `color-mix`
produces in each theme, so the two themes give a pale tint and a deep tint of the same accent.

What was checked:

| Pair | Light theme | Dark theme | Requirement |
| --- | --- | --- | --- |
| Card text on a tinted tile | 13.86:1 to 14.36:1 | 9.65:1 to 10.06:1 | 4.5:1 for text |
| Action text on a tinted tile (uses the theme text color) | 13.86:1 or more | 9.65:1 or more | 4.5:1 for text |
| State dot and tinted border on the tinted tile | 3.66:1 or more | 6.24:1 or more | 3:1 for a graphic mark |
| State dot and border on the plain card | 4.10:1 or more | 8.09:1 or more | 3:1 for a graphic mark |
| Tint of the tile against the plain card | 1.12:1 to 1.16:1 | 1.30:1 to 1.35:1 | visible without carrying the state |

Two corrections came out of this review:

- The action text of a tile no longer takes the state color. A state color used as text could not reach 4.5:1 on both a pale and a
  deep tint with one value, so the text keeps the text color of the theme and the dot and the border carry the state. This also
  strengthens the rule that the color never carries the state alone.
- The state colors used as a mark are now derived as `--vtherm-*-ink`, mixed 65% toward the text color of the theme. The raw
  accent reached only 1.93:1 to 2.37:1 on a pale tint, which fails the 3:1 required of a graphic mark.

The `home-assistant` appearance uses the color variables of the theme unchanged for its marks, on the assumption that a theme of
Home Assistant already gives legible state colors, and keeps the plain card surface, so it has no tint to contrast against.

The in-browser review of a real Home Assistant instance, in a light theme and in a dark theme, stays for the user to confirm; the
DOM tests cover the markup that this record reasons about.

## Workflow follow-up

- Archive the change only after the project review requirements are satisfied.
- Remind the user that the panel caches its resources: a hard refresh is needed after installing the build.
