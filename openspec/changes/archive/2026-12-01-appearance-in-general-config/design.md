# Design

## Context

`vtherm-color-theme` placed the appearance control in the right zone of `frontend/src/components/top-bar.ts`, beside the configuration gear. That zone is `flex: 0 0 auto` and the select can be up to `12rem` wide, so at 360 px the scrolling tab zone is squeezed until the tabs disappear (issue #12).

The appearance is stored in the browser (`window.localStorage`) and held by `panel.ts`. It is not part of the Home Assistant config entry of Versatile Thermostat.

## Goals

- The top bar never loses tab width because of a preference control.
- The appearance stays easy to find, in the general configuration, as the issue asks.
- No change to the palette, the storage key, the default or the repaint behavior.

## Non-goals

- A server-side setting. The choice stays a browser preference.
- A new appearance, or a change to the palette.

## Decisions

### Decision: a dedicated Appearance page in the group "Paramètres généraux"

The general configuration page edits the central config entry and is empty, with a creation offer, when that entry does not exist. A preference that lived inside it would be unreachable in that state and would pull Save and Create semantics into a field that writes nothing to Home Assistant. A dedicated menu entry avoids both: it is always listed, and the page shows no Save or Create action.

Alternative rejected: a section of the `general_config` hook. It would be a plugin contribution that persists through the config flow, which is wrong for a browser preference.

### Decision: keep the state and the event in the panel

`panel.ts` keeps `appearance`, `readAppearance` and `keepAppearance`. The new page receives the current value and the options, and sends the existing `vtherm-appearance-select` event. Only the sender moves from the top bar to the page, so the repaint through the host attribute and the storage behavior are unchanged.

### Decision: remove the control from the top bar instead of shrinking it

A shrunken or icon-only select would still compete with the tabs and would stay hidden behind an unlabeled glyph. Removing it makes the narrow-screen rule of the top bar simple: gear only in the right zone.

## Risks and trade-offs

- A user who liked the one-click switch needs two steps (gear, then Appearance). Appearance changes rarely, so this is accepted.
- Deep link: the new page needs a route so it can be opened directly, like the other configuration pages.

## Open questions

- Position of the entry inside "Paramètres généraux": last, after the sections of the central configuration, is the default in the tasks.
