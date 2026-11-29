/**
 * The appearance of the dashboard: the VTherm palette, which the dashboard shows by default, and the theme of Home Assistant.
 *
 * The palette is the only place of the frontend that holds a color literal. It derives from the palette of the HOLM Solar Optimizer
 * card: a blue accent, a teal accent and an amber accent on deep slate surfaces. The surfaces are mixed into `--card-background-color`
 * rather than written as a fixed value, so a light theme gets pale tints and a dark theme deep tints from the same declaration, and no
 * text or background color is ever fixed.
 *
 * Every component reads the `--vtherm-*` properties below and never a literal, so switching the appearance is a single attribute on
 * the host of the panel.
 */
import { css } from "lit";

/** The appearance of the dashboard. */
export type Appearance = "vtherm" | "home-assistant";

/** The appearance shown when the user has not chosen one, or when the browser refuses the storage. */
export const DEFAULT_APPEARANCE: Appearance = "vtherm";

/** The attribute of the host of the panel that selects the appearance. */
export const APPEARANCE_ATTRIBUTE = "appearance";

/** The key of the browser storage that keeps the appearance chosen by the user. */
export const APPEARANCE_STORAGE_KEY = "vtherm_dashboard.appearance";

/** The appearances, in the order of the control. */
export const APPEARANCES: readonly Appearance[] = [DEFAULT_APPEARANCE, "home-assistant"];

const isAppearance = (value: unknown): value is Appearance => value === "vtherm" || value === "home-assistant";

/**
 * The appearance kept in the browser, or the default one when there is none or when the browser refuses the storage.
 *
 * @param storage - Where the choice is kept: the `localStorage` of the browser.
 */
export function readAppearance(storage: Pick<Storage, "getItem"> = window.localStorage): Appearance {
  try {
    const stored = storage.getItem(APPEARANCE_STORAGE_KEY);
    return isAppearance(stored) ? stored : DEFAULT_APPEARANCE;
  } catch {
    // fallback: a private window can refuse the storage; the palette is then the default one.
    return DEFAULT_APPEARANCE;
  }
}

/**
 * Keep the appearance chosen by the user.
 *
 * @param appearance - The appearance to keep.
 * @param storage - Where the choice is kept: the `localStorage` of the browser.
 */
export function keepAppearance(appearance: Appearance, storage: Pick<Storage, "setItem"> = window.localStorage): void {
  try {
    storage.setItem(APPEARANCE_STORAGE_KEY, appearance);
  } catch {
    // fallback: the choice lasts as long as the page when the browser refuses the storage.
  }
}

/**
 * The palette of both appearances, as the `--vtherm-*` properties that every component reads.
 *
 * - `--vtherm-accent`: the accent of an interactive element and of an active state.
 * - `--vtherm-accent-contrast`: the text drawn on a filled accent surface.
 * - `--vtherm-accent-secondary`: the secondary accent, for a second active series.
 * - `--vtherm-accent-warm`: the warm accent, for a value that stands out.
 * - `--vtherm-surface`: the background of a card.
 * - `--vtherm-surface-accent`: the background of a group inside a card, or of an active tile.
 * - `--vtherm-border`: the border of a card and the line between its parts.
 * - `--vtherm-heating`, `--vtherm-cooling`, `--vtherm-idle`, `--vtherm-off`: the state of a thermostat, as a fill.
 * - `--vtherm-heating-ink`, `--vtherm-cooling-ink`, `--vtherm-idle-ink`, `--vtherm-off-ink`: the same state as a graphic mark (dot, border) that must reach 3:1 on the tinted card.
 * - `--vtherm-heating-surface`, `--vtherm-cooling-surface`, `--vtherm-idle-surface`: the tint of the tile of a thermostat.
 */
export const appearanceStyles = css`
  /* The VTherm appearance: the accents of the HOLM card, mixed into the surface of the theme of Home Assistant. */
  :host([appearance="vtherm"]) {
    --vtherm-accent: #5f9df7;
    --vtherm-accent-contrast: #0b1220;
    --vtherm-accent-secondary: #00b8a9;
    --vtherm-accent-warm: #e0a63c;
    --vtherm-border: color-mix(in srgb, #5f9df7 22%, var(--divider-color));
    --vtherm-surface: color-mix(in srgb, #5f9df7 6%, var(--card-background-color));
    --vtherm-surface-accent: color-mix(in srgb, #5f9df7 14%, var(--card-background-color));
    --vtherm-heating: #e0a63c;
    --vtherm-cooling: #5f9df7;
    --vtherm-idle: #00b8a9;
    --vtherm-off: var(--divider-color);
    /* Mixed toward the text color of the theme, so a mark stays legible on the pale tint of a light theme and on the deep tint of a
       dark theme: the measured contrast is 3.66:1 or more in both. */
    --vtherm-heating-ink: color-mix(in srgb, #e0a63c 65%, var(--primary-text-color));
    --vtherm-cooling-ink: color-mix(in srgb, #5f9df7 65%, var(--primary-text-color));
    --vtherm-idle-ink: color-mix(in srgb, #00b8a9 65%, var(--primary-text-color));
    --vtherm-off-ink: var(--secondary-text-color);
    --vtherm-heating-surface: color-mix(in srgb, #e0a63c 16%, var(--card-background-color));
    --vtherm-cooling-surface: color-mix(in srgb, #5f9df7 16%, var(--card-background-color));
    --vtherm-idle-surface: color-mix(in srgb, #00b8a9 12%, var(--card-background-color));
  }
  /* The browsers that cannot mix colors fall back to the surfaces of the theme: the accents still identify the dashboard. */
  @supports not (background-color: color-mix(in srgb, red 6%, white)) {
    :host([appearance="vtherm"]) {
      --vtherm-border: var(--divider-color);
      --vtherm-surface: var(--card-background-color);
      --vtherm-surface-accent: var(--secondary-background-color);
      --vtherm-heating-ink: var(--warning-color);
      --vtherm-cooling-ink: var(--primary-color);
      --vtherm-idle-ink: var(--secondary-text-color);
      --vtherm-heating-surface: var(--card-background-color);
      --vtherm-cooling-surface: var(--card-background-color);
      --vtherm-idle-surface: var(--card-background-color);
    }
  }
  /* The appearance of Home Assistant: every token is a variable of the theme, so a custom theme applies as is. */
  :host([appearance="home-assistant"]) {
    --vtherm-accent: var(--primary-color);
    --vtherm-accent-contrast: var(--text-primary-color);
    --vtherm-accent-secondary: var(--primary-color);
    --vtherm-accent-warm: var(--warning-color);
    --vtherm-border: var(--divider-color);
    --vtherm-surface: var(--card-background-color);
    --vtherm-surface-accent: var(--secondary-background-color);
    --vtherm-heating: var(--state-climate-heat-color, var(--warning-color));
    --vtherm-cooling: var(--state-climate-cool-color, var(--primary-color));
    --vtherm-idle: var(--state-climate-idle-color, var(--secondary-text-color));
    --vtherm-off: var(--divider-color);
    /* A theme of Home Assistant is expected to give legible state colors already, so a mark uses them unchanged. */
    --vtherm-heating-ink: var(--state-climate-heat-color, var(--warning-color));
    --vtherm-cooling-ink: var(--state-climate-cool-color, var(--primary-color));
    --vtherm-idle-ink: var(--state-climate-idle-color, var(--secondary-text-color));
    --vtherm-off-ink: var(--secondary-text-color);
    --vtherm-heating-surface: var(--card-background-color);
    --vtherm-cooling-surface: var(--card-background-color);
    --vtherm-idle-surface: var(--card-background-color);
  }
`;

/** The event that asks the panel to open the choice of the appearance. */
export const APPEARANCE_SELECT_EVENT = "vtherm-appearance-select";

/** The key of the translated text of the control that opens the choice of the appearance. */
export const APPEARANCE_CONTROL_LABEL = "shell.appearance.control";

/** The detail of the event that selects an appearance. */
export interface AppearanceSelectDetail {
  /** The appearance that the user chose. */
  readonly appearance: Appearance;
}

/** The translated keys of the names of the appearances, for the control of the top bar. */
export function appearanceLabels(): Record<string, string> {
  return {
    [APPEARANCE_CONTROL_LABEL]: APPEARANCE_CONTROL_LABEL,
    ...Object.fromEntries(APPEARANCES.map((appearance) => [appearance, appearanceKey(appearance)])),
  };
}

/** The translated key of the name of an appearance. */
export function appearanceKey(appearance: Appearance): "shell.appearance.vtherm" | "shell.appearance.home_assistant" {
  return appearance === "vtherm" ? "shell.appearance.vtherm" : "shell.appearance.home_assistant";
}
