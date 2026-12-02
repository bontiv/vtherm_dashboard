// @vitest-environment happy-dom
/** The status of the configuration sections in the left menu. */
import type { PlacedEntry } from "@vtherm/dashboard-sdk";
import { defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { VThermSideMenu, statusView } from "../src/components/side-menu.ts";
import type { MenuStatus, NavItem, NavSection } from "../src/navigation.ts";

afterEach(() => document.body.replaceChildren());

const item = (title: string, status: MenuStatus | undefined, active = false): NavItem => ({
  id: title,
  title,
  icon: undefined,
  active,
  path: `/vtherm/x/${title}`,
  entry: {} as PlacedEntry,
  status,
});

const SECTIONS: NavSection[] = [
  {
    heading: undefined,
    items: [
      item("Main", { kind: "incomplete", missing: 1 }, true),
      item("TPI", { kind: "complete" }),
      item("Window", { kind: "off" }),
      item("Advanced", { kind: "inherited" }),
      item("Lock", { kind: "refused" }),
      item("Overview", undefined),
      item("Humidity", { kind: "inherited", off: true }),
    ],
  },
];

async function mount(): Promise<ShadowRoot> {
  const menu = document.createElement("vtherm-side-menu") as VThermSideMenu;
  menu.sections = SECTIONS;
  document.body.append(menu);
  await menu.updateComplete;
  return menu.shadowRoot as ShadowRoot;
}

describe("the statuses", () => {
  it("each have an icon or a text, a tone and what a screen reader says", () => {
    expect(statusView({ kind: "complete" })).toEqual({ text: undefined, tone: "success", spoken: "complete" });
    expect(statusView({ kind: "off" })).toEqual({ text: "Off", tone: "secondary", spoken: "off" });
    expect(statusView({ kind: "inherited" })).toEqual({ text: "Central", tone: "secondary", spoken: "uses the central configuration" });
    expect(statusView({ kind: "inherited", off: true })).toEqual({ text: "Central (off)", tone: "secondary", spoken: "uses the central configuration, off" });
    expect(statusView({ kind: "incomplete", missing: 2 })).toEqual({ text: "2 missing", tone: "warning", spoken: "2 missing values" });
    expect(statusView({ kind: "refused" })).toEqual({ text: "Error", tone: "error", spoken: "refused" });
  });
});

describe("the menu without the components of Home Assistant", () => {
  it("shows the status at the right of each title, and says it with the title", async () => {
    const root = await mount();
    const links = [...root.querySelectorAll("a")];
    expect(links.map((link) => link.querySelector(".status")?.textContent?.trim() ?? null)).toEqual(["1 missing", "", "Off", "Central", "Error", null, "Central (off)"]);
    expect(links[1]?.querySelector(".status.success ha-icon")).not.toBeNull();
    expect(links[2]?.querySelector(".title")?.textContent?.replace(/\s+/g, " ").trim()).toBe("Window, off");
    expect(links[5]?.textContent?.trim()).toBe("Overview");
    expect(links[6]?.querySelector(".title")?.textContent?.replace(/\s+/g, " ").trim()).toBe("Humidity, uses the central configuration, off");
  });

  it("subdues a section that is off, or whose central values turn it off", async () => {
    const root = await mount();
    expect([...root.querySelectorAll("a.off")].map((link) => link.getAttribute("href"))).toEqual(["/vtherm/x/Window", "/vtherm/x/Humidity"]);
  });

  it("aligns a section that is off with the other entries", async () => {
    const root = await mount();
    const off = root.querySelector<HTMLElement>('a.off[href="/vtherm/x/Window"]');
    const on = root.querySelector<HTMLElement>('a[href="/vtherm/x/TPI"]');
    expect(off).not.toBeNull();
    expect(on).not.toBeNull();
    expect(getComputedStyle(off as HTMLElement).paddingLeft).toBe(getComputedStyle(on as HTMLElement).paddingLeft);
  });
});

describe("the styles of a section that is off", () => {
  /** The innermost rules of the styles of the menu, as a selector and its declarations. */
  const rules = (): { selector: string; body: string }[] => {
    const text = [VThermSideMenu.styles].flat(Infinity).map((style) => (style as { cssText: string }).cssText).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
    return [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({ selector: (match[1] ?? "").trim(), body: match[2] ?? "" }));
  };

  it("only change the color, never the position of the entry", () => {
    const off = rules().filter((rule) => rule.selector.includes(".off"));
    expect(off.map((rule) => rule.selector)).toEqual(["ha-list-item-button.off", "a.off"]);
    for (const rule of off) {
      expect(rule.body).toContain("var(--secondary-text-color)");
      expect(rule.body).not.toMatch(/\b(padding|margin|inset|left|text-indent)[\w-]*\s*:/);
    }
  });
});

describe("the menu with the components of Home Assistant", () => {
  beforeAll(() => defineHaControlMocks());

  it("draws the entries with the list of Home Assistant, the status in the slot end and the spoken status in the headline", async () => {
    const root = await mount();
    expect(root.querySelector("ha-md-list-item")).toBeNull();
    expect(root.querySelector("ul")).toBeNull();
    const lists = [...root.querySelectorAll("ha-list-base")];
    expect(lists).toHaveLength(1);
    const items = [...lists[0]!.querySelectorAll("ha-list-item-button")];
    expect(items.map((entry) => entry.getAttribute("href"))).toEqual(SECTIONS[0]!.items.map((entry) => entry.path));
    expect(items.map((entry) => entry.querySelector('[slot="end"]')?.textContent?.trim() ?? null)).toEqual(["1 missing", "", "Off", "Central", "Error", null, "Central (off)"]);
    expect(items[0]?.querySelector('[slot="headline"]')?.textContent?.replace(/\s+/g, " ").trim()).toBe("Main, 1 missing value");
  });

  it("marks the current entry with its class and aria-current, never with the active property of the list", async () => {
    const root = await mount();
    const items = [...root.querySelectorAll("ha-list-item-button")];
    expect(items.map((entry) => entry.getAttribute("aria-current"))).toEqual(["page", "false", "false", "false", "false", "false", "false"]);
    expect(items[0]?.classList.contains("current")).toBe(true);
    expect(items.some((entry) => entry.hasAttribute("active"))).toBe(false);
  });

  it("puts a section that is off, or whose central values turn it off, in the secondary color", async () => {
    const root = await mount();
    expect([...root.querySelectorAll("ha-list-item-button.off")].map((entry) => entry.getAttribute("href"))).toEqual(["/vtherm/x/Window", "/vtherm/x/Humidity"]);
  });

  it("labels the list of a section by its heading", async () => {
    const menu = document.createElement("vtherm-side-menu") as VThermSideMenu;
    menu.sections = [{ heading: "Features", items: [item("Window", { kind: "off" })] }];
    document.body.append(menu);
    await menu.updateComplete;
    const root = menu.shadowRoot as ShadowRoot;
    const id = root.querySelector("ha-list-base")?.getAttribute("aria-labelledby") ?? "";
    expect(root.getElementById(id)?.textContent).toBe("Features");
  });

  it("opens an entry in the dashboard on a plain click, and leaves a Ctrl click to the browser", async () => {
    const root = await mount();
    const host = (root as ShadowRoot).host;
    const paths: string[] = [];
    host.addEventListener("vtherm-navigate", (event) => paths.push((event as CustomEvent<{ path: string }>).detail.path));
    const entry = root.querySelectorAll("ha-list-item-button")[1] as HTMLElement;
    const ctrl = new MouseEvent("click", { button: 0, ctrlKey: true, bubbles: true, cancelable: true });
    entry.dispatchEvent(ctrl);
    expect(ctrl.defaultPrevented).toBe(false);
    expect(paths).toEqual([]);
    const plain = new MouseEvent("click", { button: 0, bubbles: true, cancelable: true });
    entry.dispatchEvent(plain);
    expect(plain.defaultPrevented).toBe(true);
    expect(paths).toEqual(["/vtherm/x/TPI"]);
  });
});
