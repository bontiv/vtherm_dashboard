// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, find, findAll, mountPanel } from "./support/dashboard-harness.ts";
import { APPEARANCE_SELECT_EVENT } from "../src/components/appearance.ts";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const bar = (panel: HTMLElement): ShadowRoot => (find(panel.shadowRoot as ShadowRoot, "vtherm-top-bar") as HTMLElement).shadowRoot as ShadowRoot;

describe("the choice of the appearance", () => {
  it("sits beside the configuration gear, in the right zone of the bar", async () => {
    const { panel } = await mountPanel();
    const root = bar(panel);
    const select = find(root, "select");
    expect(select).not.toBeNull();
    // The control comes before the gear in the right zone, and the gear is still there.
    const appearance = find(root, ".appearance") as HTMLElement;
    const gear = find(root, "nav.end") as HTMLElement;
    expect(appearance).not.toBeNull();
    expect(gear).not.toBeNull();
    expect(appearance.compareDocumentPosition(gear) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("offers the VTherm palette and the theme of Home Assistant, in that order", async () => {
    const { panel } = await mountPanel();
    const options = findAll(bar(panel), "select option");
    expect(options.map((option) => option.getAttribute("value"))).toEqual(["vtherm", "home-assistant"]);
    expect(options.map((option) => option.textContent?.trim())).toEqual(["VTherm colors", "Home Assistant theme"]);
  });

  it("starts on the VTherm palette, which is the default", async () => {
    const { panel } = await mountPanel();
    expect((find(bar(panel), "select") as HTMLSelectElement).value).toBe("vtherm");
    expect(panel.getAttribute("appearance")).toBe("vtherm");
  });

  it("names the control for screen readers", async () => {
    const { panel } = await mountPanel();
    const select = find(bar(panel), "select") as HTMLSelectElement;
    const label = find(bar(panel), `label[for="${select.id}"]`);
    expect(label?.textContent?.trim()).toBe("Color theme");
  });

  it("repaints the panel and keeps the choice when the user selects the theme of Home Assistant", async () => {
    const { panel } = await mountPanel();
    const select = find(bar(panel), "select") as HTMLSelectElement;
    select.value = "home-assistant";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await panel.updateComplete;
    expect(panel.getAttribute("appearance")).toBe("home-assistant");
    // The choice is kept for the next load.
    expect(window.localStorage.getItem("vtherm_dashboard.appearance")).toBe("home-assistant");
  });

  it("sends the choice as an event that the panel handles", async () => {
    const { panel } = await mountPanel();
    const received: string[] = [];
    // The panel handles the event on the bar and stops it there: it is observed in the capture phase, which comes first.
    panel.addEventListener(APPEARANCE_SELECT_EVENT, (event) => received.push((event as CustomEvent<string>).detail), { capture: true });
    const select = find(bar(panel), "select") as HTMLSelectElement;
    select.value = "home-assistant";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(received).toEqual(["home-assistant"]);
  });

  it("reads the stored choice when it loads, and ignores an unknown value", async () => {
    window.localStorage.setItem("vtherm_dashboard.appearance", "home-assistant");
    const first = await mountPanel();
    expect(first.panel.getAttribute("appearance")).toBe("home-assistant");
    cleanup();
    window.localStorage.setItem("vtherm_dashboard.appearance", "nonsense");
    const second = await mountPanel();
    expect(second.panel.getAttribute("appearance")).toBe("vtherm");
  });

  it("falls back to the VTherm palette when the browser refuses the storage", async () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const { panel } = await mountPanel();
    expect(panel.getAttribute("appearance")).toBe("vtherm");
  });
});
