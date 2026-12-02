# Proposal

## Why

Issue #27: some features of the core of Versatile Thermostat are now replaced by plugins and should no longer be used: the
automatic start and stop, the heating failure detection and, soon, the switch "Follow underlying temp change" of the thermostats
over a climate. The dashboard still presents them as ordinary features, so a user who turns one on today builds on something that
will be removed, without knowing that a plugin does the job.

## What Changes

- The sections of the automatic start and stop (`core_auto_start_stop`, thermostat) and of the heating failure detection
  (`core_heating_failure`, thermostat and general configuration) show a warning notice at the top of the page, in the card of the
  switch of the feature, both while the feature is off and while it is on: the feature of the core is deprecated and will be
  removed in 2027, and the corresponding plugin should be used instead.
- The tab of the underlyings ("type") of a thermostat over a climate shows the same kind of notice about the switch
  "Follow underlying temp change", which the plugin "VTherm climate replication" replaces.
- Each notice links to the page of the replacing plugin in the Add-ons catalog of the dashboard
  (`jmcollin78/vtherm_auto_start_stop`, `jmcollin78/vtherm_heating_failure_detection`, `jmcollin78/vtherm_climate_replication`),
  where it can be installed. When the catalog cannot be read, that page already says that the add-on is not found and leads back
  to the catalog.
- The texts are in English, French and German.
- Nothing is blocked: the features can still be turned on, configured and saved, as Versatile Thermostat still accepts them.

**BREAKING**: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-native-plugins`: a new requirement states which native sections are marked as deprecated, where the notice appears, what
  it says and where it links.

## Impact

- `frontend/src/native/tab-definitions.ts`: a description of the deprecation on the definitions of the tabs concerned.
- `frontend/src/components/contribution-host.ts` and `frontend/src/panel.ts`: the notice in the card of the switch of a feature.
- `frontend/src/native/native-tab.ts`: the notice at the top of the climate "type" tab.
- A small shared module that draws the notice and builds the link to the Add-ons catalog.
- Translations: `frontend/src/shell-translations.ts` and the catalog of the native plugin `core`, in English, French and German.
- Tests: `frontend/test/panel-config.test.ts`, `frontend/test/native-tabs.test.ts` (or a test of the new module), and the tests
  of the catalogs.
- Documentation: `docs/user/configuration.md`, `docs/plugins/native-plugins.md`, and the changelog.
- No change to the Python integration, the SDK or the plugin contract.
