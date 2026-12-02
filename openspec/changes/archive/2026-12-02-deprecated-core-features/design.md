# Design

## Context

See proposal.md for the motivation and specs/core-native-plugins/spec.md for the requirements.

- A native section is described by a `TabDefinition` in `frontend/src/native/tab-definitions.ts`. The sections of the automatic
  start and stop and of the heating failure detection declare a `feature` (`use_auto_start_stop_feature`,
  `use_heating_failure_detection_feature`). The climate "type" tab belongs to the plugin `core` and has no feature.
- For a contribution with a `feature`, the shell draws a card with the switch of the feature above the section
  (`VThermContributionHost.renderFeature` in `frontend/src/components/contribution-host.ts`). The panel builds its
  `FeatureControl` in `featureOf` (`frontend/src/panel.ts`), with the explanation read from the catalog of the plugin
  (`feature_intro.<feature>`). While the feature is off, the component of the section is not shown at all: only this card is.
- The native tab element (`frontend/src/native/native-tab.ts`) draws the card of a section, its description first.
- The Add-ons catalog shows the page of one add-on at `buildPath({ tab: COMPLEMENTS_TOP_TAB, entry: CATALOG_PAGE, rest: [id] })`,
  where `id` is the slug of the add-on in the catalog of the website, and says "not found" for an unknown id. The identifiers of
  these contributions are exported by `frontend/src/complements/complements-page.ts`, a heavy module.
- `followLink` (`frontend/src/components/events.ts`) navigates inside the panel, through the same path as the other links, so the
  guard of unsaved drafts applies.

## Goals / Non-Goals

**Goals:**
- One declarative place that says which native sections are deprecated and which add-on replaces them.
- The notice is visible whether the feature is on or off, without changing how the switch of the feature works.

**Non-Goals:**
- No notice in the overview widgets, the menu or the list of the features.
- No reading of the state of the switch "Follow underlying temp change": the dashboard does not know its entity today.
- No change to the SDK: third-party plugins cannot declare a deprecated section.
- No migration of the configuration: Versatile Thermostat migrates to the plugins by itself.

## Decisions

### A `deprecation` on the definition of the tab

`TabDefinition` gets an optional `deprecation: (values, kind) => Deprecation | undefined`, where `Deprecation` holds the
identifier of the replacing add-on in the catalog (`addon`). The text of the notice is the key `deprecated.notice` of the catalog
of the plugin of the tab, in English, French and German.

- `core_auto_start_stop`: `jmcollin78/vtherm_auto_start_stop`, always.
- `core_heating_failure`: `jmcollin78/vtherm_heating_failure_detection`, always (thermostat and general configuration).
- `core` "type": `jmcollin78/vtherm_climate_replication`, only for a thermostat over a climate. Its key is
  `deprecated.notice` in the catalog of `core`, which only this tab uses.

Alternative considered: a `deprecated` field on the contributions of the SDK. Rejected: it changes the public plugin contract for
a need that only the core has, and the issue is about features of the core.

Alternative considered: a list of deprecated contribution ids in the shell. Rejected: it separates the rule from the definition of
the tab and needs its own condition for the climate type.

### Where the notice is drawn

- A tab **with** a `feature` shows its notice in the card of the switch. `featureOf` in the panel finds the native definition with
  `definitionOfContribution(entry.id)`, evaluates `deprecation` with the values of the draft, and passes a `notice` (the text and the
  link) in `FeatureControl`. `renderFeature` draws it between the explanation and the switch while the feature is off, and above the
  switch while it is on. This is the only card shown while the feature is off, and the top of the page while it is on.
- A tab **without** a `feature` (the climate "type" tab) shows its notice in its own card, before the description, in
  `NativeTabElement.render`.

Alternative considered: always drawing the notice inside the native tab. Rejected: while the feature is off, the native tab is not
shown, and the spec requires the notice in that state too.

### One function draws the notice

A small module (for example `frontend/src/components/deprecation-notice.ts`) exports `renderDeprecation(source, text, addon)`: a
`warning` alert (`renderAlert`, with its fallback) holding the text and a link to the page of the add-on, followed with
`followLink`. The label of the link is a shell text (`deprecated.link`: "Find the replacing plugin in Add-ons"), in English, French
and German.

The identifiers `COMPLEMENTS_TOP_TAB` and `CATALOG_PAGE` move to a light module (for example `frontend/src/complements/ids.ts`)
that `complements-page.ts` re-exports, so that the notice does not import the page of the catalog.

### Texts

English notice of a feature: "This feature of Versatile Thermostat is deprecated and will be removed in 2027. Use the corresponding
plugin instead." The French and German texts say the same. The notice of the climate tab names the switch "Follow underlying temp
change" (the name of the entity in Versatile Thermostat, which is not translated) and the plugin "VTherm climate replication".

## Risks / Trade-offs

- [The year 2027 is written in the texts] → It is the date announced for the removal; the texts are removed with the features when
  Versatile Thermostat drops them.
- [The notice of the climate tab is shown to every thermostat over a climate, also when its switch is off] → The dashboard does not
  know the entity of the switch; the notice stays short and the plugin is one click away.
- [The slug of an add-on changes on the website] → The Add-ons page says "not found" and leads back to the catalog; a test pins the
  three slugs so that a change is deliberate.
- [The add-on is already installed] → The notice is still shown, because the feature of the core is still deprecated; the page of the
  add-on shows that it is installed.
