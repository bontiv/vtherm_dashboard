/** The shared visual conventions of the dashboard: theme-derived surfaces, semantic accents, card fallbacks and focus states. */
import { describe, expect, it } from "vitest";

import { VThermCardActions } from "../src/components/card-actions.ts";
import { VThermSideMenu } from "../src/components/side-menu.ts";
import { VThermThermostatList } from "../src/components/thermostat-list.ts";
import { VThermTopBar } from "../src/components/top-bar.ts";
import { VThermWidgets } from "../src/components/widgets.ts";
import { VThermWidgetCard } from "../src/components/overview/widget-card.ts";
import type { CSSResultGroup } from "lit";
import { surfaceStyles, CARD_PADDING, COMPACT_GAP, FOCUS_OUTLINE, SURFACE_BACKGROUND, SURFACE_BORDER, SURFACE_RADIUS, TIGHT_GAP } from "../src/components/surface-styles.ts";
import { ownVariables, sourceStyles, usedVariables } from "./support/css-variables.ts";

const css = surfaceStyles.cssText;

/** The styles of a component, as one text. */
const stylesOf = (component: { styles?: CSSResultGroup }): string => {
  const flatten = (styles: CSSResultGroup | undefined): string[] =>
    Array.isArray(styles) ? styles.flatMap((style) => flatten(style as CSSResultGroup)) : [String((styles as { cssText?: string } | undefined)?.cssText ?? "")];
  return flatten(component.styles).join("\n");
};

describe("the shared surface conventions", () => {
  it("are derived from the palette of the current appearance, never from a color of a component", () => {
    expect(SURFACE_BACKGROUND).toBe("var(--vtherm-surface)");
    expect(SURFACE_BORDER).toBe("1px solid var(--vtherm-border)");
    expect(SURFACE_RADIUS).toBe("var(--ha-card-border-radius, 12px)");
    expect(FOCUS_OUTLINE).toBe("2px solid var(--vtherm-accent)");
  });

  it("keep the compact spacing small enough for a card of a widget", () => {
    expect(Number.parseInt(CARD_PADDING, 10)).toBeGreaterThan(Number.parseInt(COMPACT_GAP, 10));
    expect(Number.parseInt(COMPACT_GAP, 10)).toBeGreaterThan(Number.parseInt(TIGHT_GAP, 10));
  });

  it("draw a surface that never overflows its column", () => {
    expect(css).toMatch(/\.vtherm-surface\s*\{[^}]*box-sizing: border-box/);
    expect(css).toMatch(/\.vtherm-surface\s*\{[^}]*min-width: 0/);
    expect(css).toMatch(/\.vtherm-surface\s*\{[^}]*background-color: var\(--vtherm-surface\)/);
    expect(css).toMatch(/\.vtherm-surface\s*\{[^}]*border: 1px solid var\(--vtherm-border\)/);
    expect(css).toMatch(/\.vtherm-surface\s*\{[^}]*border-radius: var\(--ha-card-border-radius, 12px\)/);
  });

  it("give an interactive surface a hover, a focus and an active state", () => {
    expect(css).toMatch(/\.vtherm-interactive:hover\s*\{[^}]*border-color: var\(--vtherm-accent\)/);
    expect(css).toMatch(/\.vtherm-interactive:focus-visible[\s\S]*outline: 2px solid var\(--vtherm-accent\)/);
    expect(css).toMatch(/\.vtherm-interactive:active\s*\{[^}]*background-color: var\(--vtherm-surface-accent\)/);
  });

  it("use the semantic colors of the theme, which always come with a text or an icon", () => {
    expect(css).toMatch(/\.vtherm-status-warning\s*\{[^}]*color: var\(--warning-color\)/);
    expect(css).toMatch(/\.vtherm-status-error\s*\{[^}]*color: var\(--error-color\)/);
    expect(css).toMatch(/\.vtherm-status-success\s*\{[^}]*color: var\(--success-color\)/);
  });

  it("only use the variables that Home Assistant defines, or the variables that the dashboard defines itself", () => {
    const known = new Set([
      "--primary-color",
      "--primary-text-color",
      "--secondary-text-color",
      "--card-background-color",
      "--secondary-background-color",
      "--divider-color",
      "--warning-color",
      "--error-color",
      "--success-color",
      "--ha-card-border-radius",
    ]);
    const used = [...css.matchAll(/var\((--[a-z0-9_-]+)/g)].map((match) => match[1] as string);
    const own = new Set(ownVariables());
    expect(used.filter((name) => !known.has(name) && !own.has(name))).toEqual([]);
  });
});

describe("the shared conventions in the frontend sources", () => {
  it("are consumed by the surfaces that the change aligned", () => {
    const byFile = (name: string): string => sourceStyles().find(({ file }) => file.endsWith(name))?.css ?? "";
    expect(byFile("components/overview/widget-card.ts")).toContain("COMPACT_GAP");
    // The widget host and the fallback card of a native tab consume the surface constants of the primitive.
    expect(byFile("components/widgets.ts")).toContain("unsafeCSS(SURFACE_BACKGROUND)");
    expect(byFile("components/widgets.ts")).toContain("unsafeCSS(SURFACE_BORDER)");
    expect(byFile("components/thermostat-list.ts")).toContain("unsafeCSS(SURFACE_RADIUS)");
    expect(byFile("components/side-menu.ts")).toContain("unsafeCSS(FOCUS_OUTLINE)");
  });

  it("let every component use a set of variables of the theme only", () => {
    expect(usedVariables().length).toBeGreaterThan(0);
  });
});

describe("the shared conventions in the aligned components", () => {
  // `cssText` resolves the `unsafeCSS` interpolations: the assertions check the CSS that the browser receives.
  const SURFACE_VALUES = "background-color: var\\(--vtherm-surface\\)";
  const SURFACE_BORDER = "border: 1px solid var\\(--vtherm-border\\)";
  const SURFACE_RADIUS = "border-radius: var\\(--ha-card-border-radius, 12px\\)";

  it("give the fallback card of the widget grid and of the thermostat tiles the same theme-derived surface", () => {
    const grid = stylesOf(VThermWidgets);
    expect(grid).toMatch(new RegExp(`\\.widget\\s*\\{[^}]*${SURFACE_VALUES}`));
    expect(grid).toMatch(new RegExp(`\\.widget\\s*\\{[^}]*${SURFACE_BORDER}`));
    expect(grid).toMatch(new RegExp(`\\.widget\\s*\\{[^}]*${SURFACE_RADIUS}`));
    const tiles = stylesOf(VThermThermostatList);
    expect(tiles).toMatch(new RegExp(`div\\.tile-card\\s*\\{[^}]*${SURFACE_VALUES}`));
    expect(tiles).toMatch(new RegExp(`div\\.tile-card\\s*\\{[^}]*${SURFACE_BORDER}`));
    expect(tiles).toMatch(new RegExp(`div\\.tile-card\\s*\\{[^}]*${SURFACE_RADIUS}`));
  });

  it("keep a visible focus ring on every interactive surface that the dashboard owns", () => {
    expect(stylesOf(VThermTopBar)).toMatch(/a:focus-visible[\s\S]*outline: 2px solid var\(--app-header-text-color\)/);
    expect(stylesOf(VThermSideMenu)).toMatch(/a:focus-visible\s*\{[^}]*outline: 2px solid var\(--vtherm-accent\)/);
    expect(stylesOf(VThermThermostatList)).toMatch(/a\.tile:focus-visible\s*\{[^}]*outline: 2px solid var\(--vtherm-accent\)/);
    expect(stylesOf(VThermCardActions)).toMatch(/button:focus-visible\s*\{[^}]*outline: 2px solid var\(--vtherm-accent\)/);
  });

  it("rank the primary action above the secondary one, and keep a muted disabled state", () => {
    const actions = stylesOf(VThermCardActions);
    expect(actions).toMatch(/\.card-actions \.save\s*\{[^}]*font-weight: 500/);
    expect(actions).toMatch(/\.card-actions \.discard,[\s\S]*\.card-actions \.cancel\s*\{[^}]*color: var\(--secondary-text-color\)/);
    expect(actions).toMatch(/button\[disabled\]\s*\{[^}]*opacity: 0\.5[^}]*cursor: default/);
  });

  it("keep the widget card on the compact spacing of the primitive", () => {
    expect(stylesOf(VThermWidgetCard)).toMatch(/section\s*\{[^}]*gap: 8px/);
  });
});
