/**
 * The shared visual conventions of the dashboard: the surface of a card, its radius, its border, the compact spacing, and the rest,
 * hover, focus and active states of an interactive surface.
 *
 * The colors come from the palette of the current appearance (see `appearance.ts`): the VTherm palette, which the dashboard shows by
 * default, or the theme of Home Assistant. A component reads these tokens only, so a change of appearance repaints it with no other
 * change, and the light theme, the dark theme and a custom theme all stay readable.
 */
import { css } from "lit";

/** The radius of a surface: the radius of the cards of Home Assistant, which its theme may change. */
export const SURFACE_RADIUS = "var(--ha-card-border-radius, 12px)";

/** The background of a surface: the card of the current appearance. */
export const SURFACE_BACKGROUND = "var(--vtherm-surface)";

/** The border of a surface, and the line between the parts of a card. */
export const SURFACE_BORDER = "1px solid var(--vtherm-border)";

/** The outline of a control that the keyboard reaches. */
export const FOCUS_OUTLINE = "2px solid var(--vtherm-accent)";

/** The padding of a card. */
export const CARD_PADDING = "16px";

/** The gap between the compact blocks of a card: a title, a value and a row of state. */
export const COMPACT_GAP = "8px";

/** The smallest gap between two elements of a row of a card. */
export const TIGHT_GAP = "4px";

/**
 * The classes of the shared surface conventions:
 *
 * - `vtherm-surface`: the background, border and radius of a card, with the box model that never overflows its column.
 * - `vtherm-interactive`: the transition and the hover, focus and active states of a surface that the pointer or the keyboard reaches.
 * - `vtherm-accent-surface`: a muted surface of the appearance, for a group inside a card such as the advanced settings.
 * - `vtherm-focus-visible`: the focus ring of a control that the dashboard owns, such as the plain button of a fallback.
 * - `vtherm-status-warning`, `vtherm-status-error`, `vtherm-status-success`: the semantic color of a status, which always comes with a
 *   text or an icon.
 */
export const surfaceStyles = css`
  .vtherm-surface {
    box-sizing: border-box;
    min-width: 0;
    color: var(--primary-text-color);
    background-color: var(--vtherm-surface);
    border: 1px solid var(--vtherm-border);
    border-radius: var(--ha-card-border-radius, 12px);
  }
  .vtherm-interactive {
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease;
  }
  .vtherm-interactive:hover {
    border-color: var(--vtherm-accent);
  }
  .vtherm-interactive:focus-visible,
  .vtherm-focus-visible:focus-visible {
    outline: 2px solid var(--vtherm-accent);
    outline-offset: 2px;
  }
  .vtherm-interactive:active {
    background-color: var(--vtherm-surface-accent);
  }
  .vtherm-accent-surface {
    background-color: var(--vtherm-surface-accent);
  }
  .vtherm-status-warning {
    color: var(--warning-color);
  }
  .vtherm-status-error {
    color: var(--error-color);
  }
  .vtherm-status-success {
    color: var(--success-color);
  }
`;
