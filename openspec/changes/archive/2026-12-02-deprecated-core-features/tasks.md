# Tasks

## 1. Deprecation data and notice

- [x] 1.1 Move `COMPLEMENTS_TOP_TAB` and `CATALOG_PAGE` (and `INSTALLED_PAGE`) to a light module such as
  `frontend/src/complements/ids.ts` (TypeScript, English comments) and re-export them from `complements-page.ts`. Verify with
  `npm run typecheck` and the existing complements tests.
- [x] 1.2 Add the optional `deprecation: (values, kind) => Deprecation | undefined` to `TabDefinition` in
  `frontend/src/native/tab-definitions.ts`, with `Deprecation = { addon: string }`, and set it on `core_auto_start_stop`
  (`jmcollin78/vtherm_auto_start_stop`), `core_heating_failure` (`jmcollin78/vtherm_heating_failure_detection`, thermostat and
  central) and the `core` "type" tab (`jmcollin78/vtherm_climate_replication`, only for a thermostat over a climate). Verify with a
  test in `frontend/test/native-tabs.test.ts` that pins the three slugs and that the "type" tab of a thermostat over a switch or a
  valve, and the other tabs, have no deprecation.
- [x] 1.3 Add the key `deprecated.notice` to `scripts/native-texts.ts` for the plugins `core_auto_start_stop`,
  `core_heating_failure` and `core` (the switch "Follow underlying temp change" and the plugin "VTherm climate replication"), in
  English, French and German, then run `npm run catalogs:generate`. Verify with `npm run check:catalogs` and the catalog tests
  (`frontend/test/i18n.test.ts`).
- [x] 1.4 Add the shell text `deprecated.link` ("Find the replacing plugin in Add-ons") in English, French and German to
  `frontend/src/shell-translations.ts`. Verify that `frontend/test/shell-translations.test.ts` passes.
- [x] 1.5 Create the module that draws the notice (for example `frontend/src/components/deprecation-notice.ts`): a `warning`
  alert through `renderAlert` with the text and a link to `buildPath({ tab: COMPLEMENTS_TOP_TAB, entry: CATALOG_PAGE, rest: [addon] })`
  followed with `followLink`. Verify with a test (for example `frontend/test/deprecation-notice.test.ts`): the alert is a warning,
  holds the text, and its link has the path of the add-on and navigates inside the panel without a full page load.

## 2. Notice in the card of a feature

- [x] 2.1 Add an optional `notice` to `FeatureControl` in `frontend/src/components/contribution-host.ts` and draw it in
  `renderFeature`: after the explanation and before the switch while the feature is off, above the switch while it is on. Verify
  with a test of the contribution host for both states, and that a feature without a notice renders as before.
- [x] 2.2 In `featureOf` of `frontend/src/panel.ts`, find the native definition with `definitionOfContribution(entry.id)`, evaluate
  its `deprecation` with the values of the draft and the kind, and pass the notice with the text `deprecated.notice` of the plugin.
  Verify in `frontend/test/panel-config.test.ts`: the sections of the automatic start and stop and of the heating failure detection
  (thermostat and general configuration) show the notice with the feature off and on, the window section shows none, and the
  switch still turns the feature on and the draft saves it.
- [x] 2.3 Verify in `frontend/test/panel-config.test.ts` that following the link of the notice with a dirty draft goes through the
  guard of unsaved changes, as the other links of the panel do.
- [x] 2.4 Document the notices in `docs/user/configuration.md` (sections of the automatic start and stop and of the heating
  failure detection: deprecated, removed in 2027, the replacing plugins and the link to Add-ons) and add the key
  `deprecated.notice` to the description of the catalogs in `docs/plugins/native-plugins.md` if that page lists them. Verify with
  `npm run check:docs`, `npm run check:completeness` and `npm run test:docs`.

## 3. Notice in the climate "type" tab

- [x] 3.1 In `NativeTabElement.render` (`frontend/src/native/native-tab.ts`), draw the notice before the description when the tab has
  no `feature` and its `deprecation` gives one for the values and the kind. Verify in `frontend/test/native-tabs.test.ts`: the "type"
  tab of a thermostat over a climate shows the notice about "Follow underlying temp change" with the link to
  `jmcollin78/vtherm_climate_replication`; over a switch or a valve, it shows none; the tabs of the features do not show it twice.
- [x] 3.2 Document the notice in the section of the underlyings of a thermostat over a climate in `docs/user/configuration.md`. Verify
  with `npm run check:docs` and `npm run test:docs`.

## 4. Changelog and integration check

- [x] 4.1 Add an entry under `[Unreleased]` → `Added` in `CHANGELOG.md` that cites issue #27. Verify with `npm run check:docs`.
- [x] 4.2 Run the whole frontend test suite, `npm run lint`, `npm run typecheck`, `npm run check:js` and `npm run check:catalogs` in
  the dev container and verify they pass.
- [x] 4.3 In the dev container, build the frontend and open the dashboard: verify that the sections of the automatic start and stop
  and of the heating failure detection, and the tab of the underlyings of a thermostat over a climate, show the notice in English and
  French, and that its link opens the page of the add-on in the catalog.

## Workflow follow-up

- Archive the change with the release that ships it.
