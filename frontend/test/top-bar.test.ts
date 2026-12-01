// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, find, findAll, mountPanel } from "./support/dashboard-harness.ts";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const bar = (panel: HTMLElement): HTMLElement => find(panel.shadowRoot as ShadowRoot, "vtherm-top-bar") as HTMLElement;
const barRoot = (panel: HTMLElement): ShadowRoot => bar(panel).shadowRoot as ShadowRoot;
/** The parts of the bar, in order: the classes of the elements at the top of its shadow root. */
const parts = (root: ShadowRoot): string[] => [...root.children].filter((element) => element.localName !== "style").map((element) => element.className);

describe("the top bar without the choice of the appearance", () => {
  it("holds no control of the appearance, on a wide screen", async () => {
    const { panel } = await mountPanel();
    const root = barRoot(panel);
    expect(find(root, "select")).toBeNull();
    expect(find(root, ".appearance")).toBeNull();
    expect(findAll(root, "label")).toHaveLength(0);
  });

  it("ends with the configuration gear alone in its right zone", async () => {
    const { panel } = await mountPanel();
    const root = barRoot(panel);
    expect(parts(root)).toEqual(["heading", "scroller", "end"]);
    const end = find(root, "nav.end") as HTMLElement;
    expect([...end.children].map((child) => child.localName)).toEqual(["a"]);
    expect(end.querySelector("a")?.getAttribute("aria-label")).toBe("Configuration");
  });

  it("gives the tabs all the width between the menu button of Home Assistant and the gear, on a narrow screen", async () => {
    const { panel } = await mountPanel();
    const element = bar(panel) as HTMLElement & { compact: boolean; haMenu: boolean; updateComplete: Promise<boolean> };
    element.compact = true;
    element.haMenu = true;
    await element.updateComplete;
    const root = barRoot(panel);
    // The heading is only read by screen readers on a narrow screen: nothing else than the gear shares the bar with the tabs.
    expect(parts(root)).toEqual(["ha-menu", "heading", "scroller", "end"]);
    expect(element.hasAttribute("compact")).toBe(true);
  });
});
