# Design

## Context

`frontend/src/components/side-menu.ts` draws the entries of the left menu either as `ha-md-list-item` (when Home Assistant defines it)
or as fallback `<a>` links. An entry whose status is `off` or `inherited` with `off: true` gets the class `off` (`isOff`, `itemClass`).
The styles of that class do two things:

- `ha-md-list-item.off`: secondary color for the label and the leading icon, plus `padding-inline-start: 16px`.
- `a.off`: secondary color, plus `padding-left: 32px` (the other links have `padding: 10px 16px`).

The extra padding is the indentation reported in issue #20. The same component is used in the drawer of a phone
(`frontend/src/panel.ts`), so one fix covers both.

## Goals / Non-Goals

**Goals:**
- Off entries start at the same horizontal position as the other entries, in both rendering paths.
- Keep the subdued look (secondary color for title and icon) and the `Off` / `Central (off)` status.

**Non-Goals:**
- No change to how statuses are computed, to their priority, or to what a screen reader says.
- No new visual treatment (opacity, italic, separator) for off entries.

## Decisions

- **Remove the padding rules instead of compensating them.** The `off` rules keep only the color custom properties and `color`; the
  `padding-inline-start` and `padding-left` declarations are deleted. The entry then inherits the padding of every other entry,
  including the `border-left` of the fallback link that marks the current page. Alternative considered: setting the padding of all
  entries to the off value. Rejected: it would move every entry and change the look of the menu for no reason.
- **Keep the class name `off`.** Tests and the status logic already rely on it; only its styles change.
- **Test the alignment through the styles, not through layout.** The tests run in happy-dom, which does not lay out the shadow DOM
  reliably. The test checks that the off entry of the fallback path gets the same computed `padding-left` as an enabled entry when
  happy-dom resolves it, and in all cases that the static styles of `VThermSideMenu` set no padding on a selector holding `.off`. A
  manual check in the development environment (desktop menu and phone drawer) completes it.
- **Wording.** The French requirement drops "en retrait" for "dans la couleur de texte secondaire, et alignée sur les autres entrées".
  The English docs replace "The entry is in retreat" by "The entry is shown in the secondary color", and the code comments of
  `side-menu.ts` say "subdued" instead of "in retreat".

## Risks / Trade-offs

- [Off entries are less visible as a group once they are no longer shifted] → The secondary color and the `Off` text status stay, and
  statuses are never only conveyed by color (requirement "Statuts d'une section").
- [A Home Assistant version gives `ha-md-list-item` a different default padding] → The off entry inherits that same default as the other
  entries, so it stays aligned whatever the value.
