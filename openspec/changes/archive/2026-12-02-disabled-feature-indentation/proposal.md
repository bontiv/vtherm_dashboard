# Proposal

## Why

Issue #20: in the left menu of a configuration (thermostat or central), the entry of a section whose feature is off is shifted to the
right, so the list looks broken and the off entries look like children of the entry above them. The requirement says the entry is
"en retrait", which was meant as "subdued", but was implemented as an indentation. An off entry must line up with the other entries and
only stand back by its color.

## What Changes

- The menu entry of a section with the status off or inherited off keeps the same horizontal position as the other entries: its icon,
  title and status line up with those of the enabled entries, with the components of Home Assistant and with the fallback links.
- The entry stays subdued: its title and icon keep the secondary text color, and its status keeps `Off` or `Central (off)`. The
  highlight of the current entry, the hover and the keyboard focus are unchanged.
- The same applies in the drawer of a phone, which shows the same menu.
- The wording "in retreat" in the documentation and in the requirement is replaced by a description of the subdued color, so it is no
  longer read as an indentation.

No API, plugin contract or status computation changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `config-section-status`: the requirement "Sections des fonctionnalités éteintes" states that an off entry is shown in the secondary
  color and aligned with the other entries, instead of "en retrait".

## Impact

- `frontend/src/components/side-menu.ts`: the styles of the classes `off` of `ha-md-list-item` and of the fallback link.
- `frontend/test/side-menu-status.test.ts`: tests of the alignment of the off entries.
- `docs/user/dashboard.md` and `docs/plugins/hooks-and-placement.md`: the tables of the statuses.
- `CHANGELOG.md`: an entry under `[Unreleased]`.
