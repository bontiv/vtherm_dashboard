// @vitest-environment happy-dom
/** The grid of the widgets: its columns, the size of each card, its order, its cards and what each widget receives. */
import { resolveWidgetSize } from "@vtherm/dashboard-sdk";
import type { PlacedEntry, ShownContribution, WidgetSize } from "@vtherm/dashboard-sdk";
import { defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BLOCK_TONES, VThermWidgets, WIDGET_GAP, blockTone, gridColumns, rowSpanOf, spanOf } from "../src/components/widgets.ts";
import { WIDGET_IDS } from "../src/native/widgets/ids.ts";

/** A widget that records what it receives. */
class RecordingWidget extends HTMLElement {
  hass: unknown;
  narrow: unknown;
  thermostatId: unknown;
  central: unknown;
  presentation: unknown;
}
if (customElements.get("recording-widget") === undefined) {
  customElements.define("recording-widget", RecordingWidget);
}

/** A resolved widget, as the placement engine gives it. */
function entry(id: string, size?: WidgetSize): PlacedEntry {
  const contribution = { id, component: "recording-widget", ...(size === undefined ? {} : { size }) } as ShownContribution;
  return { id, pluginId: id.split(".")[0] as string, hook: "thermostat_widget", contribution, size: resolveWidgetSize(size) };
}

/** A ResizeObserver whose measure the test gives. */
let observed: ((width: number) => void) | undefined;
class FakeResizeObserver {
  constructor(callback: (records: { contentRect: { width: number } }[]) => void) {
    observed = (width) => callback([{ contentRect: { width } }]);
  }
  observe(): void {}
  disconnect(): void {
    observed = undefined;
  }
}

async function mount(entries: readonly PlacedEntry[], props: Partial<Pick<VThermWidgets, "narrow" | "thermostatId">> = {}, width?: number): Promise<{ grid: VThermWidgets; cards: HTMLElement[] }> {
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  const grid = document.createElement("vtherm-widgets") as VThermWidgets;
  Object.assign(grid, { entries, hass: { language: "en" }, ...props });
  document.body.append(grid);
  await grid.updateComplete;
  if (width !== undefined) {
    observed?.(width);
    await grid.updateComplete;
  }
  return { grid, cards: [...(grid.shadowRoot as ShadowRoot).querySelectorAll<HTMLElement>(".widget")] };
}

/** The styles of the grid, as one text. */
const css = (VThermWidgets.styles as readonly { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("the number of columns", () => {
  it("is the number of columns of 280 px that the width holds, gaps included", () => {
    expect(gridColumns(1440, 16)).toBe(4);
    expect(gridColumns(1440 - 32, WIDGET_GAP)).toBe(4);
    expect(gridColumns(575, 16)).toBe(1);
    expect(gridColumns(576, 16)).toBe(2);
    expect(gridColumns(880, 16)).toBe(3);
  });

  it("is at least one, even before the width is known", () => {
    expect(gridColumns(343, 16)).toBe(1);
    expect(gridColumns(0, 16)).toBe(1);
    expect(gridColumns(Number.NaN, 16)).toBe(1);
  });

  it("follows the measure of the grid", async () => {
    const { grid } = await mount([entry("a.one")], {}, 1440 - 32);
    expect(grid.gridColumns).toBe(4);
    expect(grid.style.getPropertyValue("--vtherm-widget-columns")).toBe("4");
    observed?.(600);
    await grid.updateComplete;
    expect(grid.style.getPropertyValue("--vtherm-widget-columns")).toBe("2");
  });
});

describe("the width and the height of a card", () => {
  it("takes the columns that the widget declares", async () => {
    expect(spanOf({ columns: 2 }, 4)).toBe("span 2");
    const { cards } = await mount([entry("a.two", { columns: 2 })], {}, 1408);
    expect(cards[0]?.style.gridColumn).toBe("span 2");
  });

  it("reduces a width larger than the grid to the grid, so that nothing overflows", async () => {
    expect(spanOf({ columns: 3 }, 2)).toBe("span 2");
    const { cards } = await mount([entry("a.three", { columns: 3 })], {}, 600);
    expect(cards[0]?.style.gridColumn).toBe("span 2");
  });

  it("takes the whole row for full, whatever the number of columns", () => {
    expect(spanOf({ columns: "full" }, 1)).toBe("1 / -1");
    expect(spanOf({ columns: "full" }, 4)).toBe("1 / -1");
  });

  it("spans the rows that the widget declares, in rows of 120 px that grow with a higher card", async () => {
    expect(rowSpanOf(2)).toBe("span 2");
    expect(rowSpanOf(3)).toBe("span 3");
    expect(css).toContain("--vtherm-widget-row: 120px");
    expect(css).toContain("--vtherm-widget-gap: 16px");
    // Rows of at least one unit, which grow to the content of a card: nothing is clipped.
    expect(css).toMatch(/:host\s*\{[^}]*grid-auto-rows: minmax\(var\(--vtherm-widget-row\), auto\)/);
    expect(css).not.toMatch(/\.widget\s*\{[^}]*(max-height|overflow-y: (auto|scroll))/);
    const { cards } = await mount([entry("a.tall", { rows: 2 }), entry("a.taller", { rows: 3 })], {}, 1408);
    expect(cards[0]?.style.gridRow).toBe("span 2");
    expect(cards[1]?.style.gridRow).toBe("span 3");
    expect(cards[0]?.style.height).toBe("");
    expect(cards[0]?.getAttribute("style")).not.toContain("min-height");
  });

  it("gives one column and one row to a widget without size", async () => {
    expect(spanOf(undefined, 4)).toBe("span 1");
    expect(rowSpanOf(undefined)).toBe("span 1");
    const { cards } = await mount([entry("a.plain")], {}, 1408);
    expect(cards[0]?.style.gridColumn).toBe("span 1");
    expect(cards[0]?.style.gridRow).toBe("span 1");
    expect(cards[0]?.getAttribute("style")).not.toContain("min-height");
  });

  it("keeps the order of the placements, so the cards of one row stack beside a card of two rows", async () => {
    // No dense packing: the cards of one row that follow a card of two rows fill the cells beside its second row, in their order.
    expect(css).not.toContain("dense");
    const { cards } = await mount([entry("a.chart", { columns: 1, rows: 2 }), entry("a.small1"), entry("a.small2")], {}, 600);
    expect(cards.map((card) => card.dataset["widget"])).toEqual(["a.chart", "a.small1", "a.small2"]);
    expect(cards.map((card) => card.style.gridRow)).toEqual(["span 2", "span 1", "span 1"]);
  });

  it("puts every card on one column on a narrow screen, and keeps its rows", async () => {
    const { grid, cards } = await mount([entry("a.full", { columns: "full", rows: 2 }), entry("a.wide", { columns: 3, rows: 1 })], { narrow: true }, 1408);
    expect(grid.gridColumns).toBe(1);
    expect(grid.style.getPropertyValue("--vtherm-widget-columns")).toBe("1");
    expect(cards[1]?.style.gridColumn).toBe("span 1");
    expect(cards[0]?.style.gridRow).toBe("span 2");
    // The narrow styles force the column only, never the rows.
    expect(css).not.toMatch(/@media \(max-width: 700px\)[^@]*grid-row/);
    // Under the threshold of the phone, the styles alone give one column, before any measure.
    expect(css).toMatch(/@media \(max-width: 700px\)[^@]*grid-template-columns: minmax\(0, 1fr\)/);
    expect(css).toMatch(/@media \(max-width: 700px\)[^@]*\.widget\s*\{[^}]*grid-column: 1 \/ -1 !important/);
  });
});

describe("the tint of the top border of a block", () => {
  it("is one of the five tints of the rotation, for every identifier", () => {
    for (const id of ["core.widget.temperature", "core.widget.mode", "x", "", "a.very.long.identifier.of.a.contribution"]) {
      const tone = blockTone(id);
      expect(tone).toBeGreaterThanOrEqual(1);
      expect(tone).toBeLessThanOrEqual(BLOCK_TONES);
      expect(Number.isInteger(tone)).toBe(true);
    }
  });

  it("follows the identifier and not the position: the same identifier keeps its tint whatever the order", async () => {
    const ids = ["core.widget.temperature", "core.widget.mode", "core.widget.alerts"];
    const straight = await mount(ids.map((id) => entry(id)), {}, 900);
    const tonesStraight = straight.cards.map((card) => card.dataset["tone"]);
    const reversed = await mount([...ids].reverse().map((id) => entry(id)), {}, 900);
    const tonesReversed = reversed.cards.map((card) => card.dataset["tone"]).reverse();
    expect(tonesStraight).toEqual(ids.map((id) => String(blockTone(id))));
    expect(tonesReversed).toEqual(tonesStraight);
  });

  it("is stamped on every card, in the card and in its fallback", async () => {
    const { cards } = await mount([entry("a.one"), entry("b.two")], {}, 1408);
    for (const card of cards) {
      expect(card.dataset["tone"]).toMatch(/^[1-5]$/);
    }
    expect(css).toMatch(/\.widget\s*\{[^}]*border-top-width: 3px/);
    for (const tone of [1, 2, 3, 4, 5]) {
      expect(css).toContain(`.widget[data-tone="${tone}"]`);
    }
    expect(css).toContain("border-top-color: var(--vtherm-block-1-ink)");
    expect(css).toContain("border-top-color: var(--vtherm-block-5-ink)");
  });
});

describe("the order of the cards", () => {
  it("never fills a hole by moving a card", () => {
    expect(css).not.toContain("dense");
    expect(css).toMatch(/grid-auto-flow: row/);
    expect(css).toMatch(/grid-template-columns: repeat\(var\(--vtherm-widget-columns, 1\), minmax\(0, 1fr\)\)/);
  });

  it("keeps the order of the placements in the page, whatever the sizes, for the reading and the keyboard", async () => {
    const entries = [entry("a.wide", { columns: 2 }), entry("a.small"), entry("a.full", { columns: "full" }), entry("a.last", { columns: 3, rows: 3 })];
    const { cards } = await mount(entries, {}, 900);
    expect(cards.map((card) => card.dataset["widget"])).toEqual(["a.wide", "a.small", "a.full", "a.last"]);
  });
});

describe("the card and what a widget receives", () => {
  it("keeps split fragments with the same contribution ID as independent hosts", async () => {
    const mode = entry(WIDGET_IDS.mode);
    const { grid } = await mount([mode], { thermostatId: "entry_salon" });
    grid.lineage = [{ entry: mode, state: "active", replacementChain: [], resolvedState: "active" }];
    await grid.updateComplete;
    const hosts = [...(grid.shadowRoot as ShadowRoot).querySelectorAll<HTMLElement & { contributionId: string; updateComplete: Promise<unknown> }>("vtherm-contribution")];
    expect(hosts).toHaveLength(2);
    await Promise.all(hosts.map((host) => host.updateComplete));
    const widgets = hosts.map((host) => host.shadowRoot?.querySelector("recording-widget") as RecordingWidget);
    expect(hosts.map((host) => host.contributionId)).toEqual([WIDGET_IDS.mode, WIDGET_IDS.mode]);
    expect(widgets[0]).not.toBe(widgets[1]);
    expect(widgets.map((widget) => widget.presentation)).toEqual(["mode-action", "status"]);
    grid.narrow = true;
    await grid.updateComplete;
    await Promise.all(hosts.map((host) => host.updateComplete));
    expect(widgets.map((widget) => widget.narrow)).toEqual([true, true]);
  });

  it("draws the widget in an element of the look of a card when ha-card is not defined", async () => {
    expect(customElements.get("ha-card")).toBeUndefined();
    const { cards } = await mount([entry("a.plain")], {}, 1408);
    expect(cards[0]?.localName).toBe("div");
    expect(css).toMatch(/\.widget\s*\{[^}]*background-color: var\(--vtherm-surface\)[^}]*border: 1px solid var\(--vtherm-border\)[^}]*border-radius: var\(--ha-card-border-radius, 12px\)/);
  });

  it("draws the widget in ha-card when it is defined, with the same border, radius and background as before", async () => {
    defineHaControlMocks();
    const { cards } = await mount([entry("old.widget")], {}, 1408);
    expect(cards[0]?.localName).toBe("ha-card");
    expect(cards[0]?.classList.contains("widget")).toBe(true);
    // A widget of a plugin published before the sizes: one column and one row, which grows with its content.
    expect(cards[0]?.style.gridColumn).toBe("span 1");
    expect(cards[0]?.style.gridRow).toBe("span 1");
    expect(cards[0]?.getAttribute("style")).not.toContain("min-height");
  });

  it("gives hass, narrow and the thermostat to each widget", async () => {
    const { grid, cards } = await mount([entry("a.plain")], { thermostatId: "entry_salon", narrow: true }, 1408);
    const host = cards[0]?.querySelector("vtherm-contribution") as HTMLElement & { updateComplete: Promise<unknown> };
    await host.updateComplete;
    const widget = (host.shadowRoot?.querySelector("recording-widget") ?? host.querySelector("recording-widget")) as RecordingWidget;
    expect(widget.hass).toBe(grid.hass);
    expect(widget.narrow).toBe(true);
    expect(widget.thermostatId).toBe("entry_salon");
    expect(widget.central).toBeUndefined();
  });
});
