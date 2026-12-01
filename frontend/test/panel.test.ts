// @vitest-environment happy-dom
import { CORE_MENU_GROUPS, CORE_TOP_TABS } from "@vtherm/dashboard-sdk";
import type { UiPluginDefinition } from "@vtherm/dashboard-sdk";
import { afterEach, describe, expect, it, vi } from "vitest";

import manifest from "../../custom_components/vtherm_dashboard/manifest.json" with { type: "json" };

import { cleanup, find, findAll, mountPanel, nativePlugins, page, plugin, thermostats } from "./support/dashboard-harness.ts";
import { settle } from "./support/dashboard-harness.ts";
import type { TestPlugin } from "./support/dashboard-harness.ts";
import { APPEARANCE_SELECT_EVENT } from "../src/components/appearance.ts";
import { defineCorePages } from "../src/native/core-pages.ts";
import { APPEARANCE_PAGE_ID } from "../src/native/native-plugin.ts";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const natives: TestPlugin[] = nativePlugins.map((definition) => ({ definition }));
const texts = (nodes: readonly HTMLElement[]) => nodes.map((node) => node.textContent?.trim());

describe("the frame", () => {
  it("shows the tabs of the plugins, the default page, the menu and the breadcrumb", async () => {
    const { panel } = await mountPanel();
    const bar = find(panel.shadowRoot as ShadowRoot, "vtherm-top-bar") as HTMLElement;
    expect(texts(findAll(bar.shadowRoot as ShadowRoot, "nav.start a"))).toEqual(["Dashboard", "Thermostats"]);
    expect(texts(findAll(panel.shadowRoot as ShadowRoot, "vtherm-breadcrumb li"))).toEqual(["Dashboard", "core.page.overview"]);
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-overview-el")).not.toBeNull();
  });

  it("shows the configuration gear alone on the right, without text, with an accessible name and a tooltip", async () => {
    const { panel } = await mountPanel();
    const bar = find(panel.shadowRoot as ShadowRoot, "vtherm-top-bar") as HTMLElement;
    const gear = findAll(bar.shadowRoot as ShadowRoot, "nav.end a");
    expect(gear).toHaveLength(1);
    expect(gear[0]?.getAttribute("aria-label")).toBe("Configuration");
    expect(gear[0]?.getAttribute("title")).toBe("Configuration");
    expect(gear[0]?.textContent?.trim()).toBe("");
    expect(gear[0]?.querySelector("ha-icon")).not.toBeNull();
  });

  it("marks the current tab, and the current entry of the menu", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.configuration}/core.page.plugins` });
    const bar = find(panel.shadowRoot as ShadowRoot, "vtherm-top-bar") as HTMLElement;
    expect(findAll(bar.shadowRoot as ShadowRoot, 'a[aria-selected="true"]').map((tab) => tab.getAttribute("href"))).toEqual([`/vtherm/${CORE_TOP_TABS.configuration}`]);
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    expect(texts(findAll(menu.shadowRoot as ShadowRoot, 'a[aria-current="page"]'))).toEqual(["core.page.plugins"]);
    expect(texts(findAll(menu.shadowRoot as ShadowRoot, "h2"))).toEqual(["Versatile Thermostat", "Dashboard"]);
  });

  it("hides the menu of the Dashboard tab when it has a single page", async () => {
    const { panel } = await mountPanel();
    expect(find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu")).toBeNull();
    expect(find(panel.shadowRoot as ShadowRoot, "aside")).toBeNull();
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-overview-el")).not.toBeNull();
  });

  it("shows the menu of the Dashboard tab when it has several pages", async () => {
    const withPage = plugin("core_extra", { global_page: [page("core_extra.page.history")] });
    const { panel } = await mountPanel({ plugins: [...natives, { definition: withPage }] });
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    expect(texts(findAll(menu.shadowRoot as ShadowRoot, "a"))).toEqual(["core.page.overview", "core_extra.page.history"]);
  });

  it("scrolls the menu on its own and stays inside its column", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    const styles = (find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu")?.constructor as { styles?: { cssText: string } | readonly { cssText: string }[] }).styles;
    const css = (Array.isArray(styles) ? styles : [styles]).map((style) => String(style?.cssText)).join("\n");
    expect(css).toContain("overflow-y: auto");
  });
});

describe("the routes", () => {
  it("opens a page when the user clicks its link, and the address changes", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    const link = findAll<HTMLAnchorElement>(menu.shadowRoot as ShadowRoot, "a").find((anchor) => anchor.textContent?.trim() === "core.page.plugins") as HTMLAnchorElement;
    link.click();
    await settle(panel);
    expect(window.location.pathname).toBe(`/vtherm/${CORE_TOP_TABS.configuration}/core.page.plugins`);
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-plugins-el")).not.toBeNull();
    expect(texts(findAll(panel.shadowRoot as ShadowRoot, "vtherm-breadcrumb li"))).toEqual(["Configuration", "core.page.plugins"]);
  });

  it("follows the address when Home Assistant gives its own route to the panel, as it does at each navigation", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    // Home Assistant sets `route` on every custom panel, before the panel reads the address.
    const fromHomeAssistant = panel as unknown as { route: unknown };
    fromHomeAssistant.route = { prefix: "/vtherm", path: `/${CORE_TOP_TABS.configuration}` };
    await settle(panel);
    expect(find(panel.shadowRoot as ShadowRoot, "core-general-main-el")).not.toBeNull();
    window.history.pushState(null, "", `/vtherm/${CORE_TOP_TABS.configuration}/core.page.plugins`);
    fromHomeAssistant.route = { prefix: "/vtherm", path: `/${CORE_TOP_TABS.configuration}/core.page.plugins` };
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    await settle(panel);
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-plugins-el")).not.toBeNull();
    expect(texts(findAll(panel.shadowRoot as ShadowRoot, "vtherm-breadcrumb li"))).toEqual(["Configuration", "core.page.plugins"]);
  });

  it("goes back with the history of the browser", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    findAll<HTMLAnchorElement>(menu.shadowRoot as ShadowRoot, "a")[1]?.click();
    await settle(panel);
    window.history.replaceState(null, "", `/vtherm/${CORE_TOP_TABS.configuration}/core.general.main`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    await settle(panel);
    expect(find(panel.shadowRoot as ShadowRoot, "core-general-main-el")).not.toBeNull();
  });

  it("shows the same page again after a reload", async () => {
    const path = `/vtherm/${CORE_TOP_TABS.thermostats}/climate.salon/core_tpi.tab.main`;
    const { panel } = await mountPanel({ path });
    expect(texts(findAll(panel.shadowRoot as ShadowRoot, "vtherm-breadcrumb li"))).toEqual(["Thermostats", "Salon", "core_tpi.tab.main"]);
    expect(find(panel.shadowRoot as ShadowRoot, "core_tpi-tab-main-el")).not.toBeNull();
    expect(window.location.pathname).toBe(path);
  });

  it("shows the default page with a message for an address that designates nothing, and the message can be closed", async () => {
    const { panel } = await mountPanel({ path: "/vtherm/nothing.top/gone" });
    const notice = find(panel.shadowRoot as ShadowRoot, ".notice") as HTMLElement;
    expect(notice.textContent).toContain("does not exist");
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-overview-el")).not.toBeNull();
    find(notice, "button")?.click();
    await settle(panel);
    expect(find(panel.shadowRoot as ShadowRoot, ".notice")).toBeNull();
  });

  it("opens the same page of another thermostat when it has it, and the overview when it does not", async () => {
    const withWindow = plugin("core_window", { thermostat_config: [page("core_window.tab.main", { visible: (context: { thermostatType: string }) => context.thermostatType === "over_switch" })] });
    const { panel } = await mountPanel({ plugins: [...natives, { definition: withWindow }], path: `/vtherm/${CORE_TOP_TABS.thermostats}/climate.salon/core_window.tab.main` });
    const select = find<HTMLSelectElement>(find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu")?.shadowRoot as ShadowRoot, "select") as HTMLSelectElement;
    select.value = "climate.chambre";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await settle(panel);
    expect(window.location.pathname).toBe(`/vtherm/${CORE_TOP_TABS.thermostats}/climate.chambre`);
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-thermostat_overview-el")).not.toBeNull();
  });
});

describe("the thermostats tab", () => {
  it("shows the list of the thermostats in full width, without menu", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.thermostats}` });
    expect(find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu")).toBeNull();
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    // Without area, the thermostats are ordered by name.
    expect(texts(findAll(list.shadowRoot as ShadowRoot, ".name"))).toEqual(["Chambre", "Salon"]);
  });

  it("reads the list again when Home Assistant moves a thermostat to another area, and only then", async () => {
    let area = "living";
    const located = async (message: Record<string, unknown>) =>
      message["type"] === "vtherm_dashboard/get_thermostats"
        ? {
            thermostats: [
              { id: "climate.salon", name: "Salon", type: "over_switch", read_only: false, device_id: "device-salon", climate_entity_id: "climate.salon", area_id: area, area_name: null, floor_name: null, floor_level: null },
            ],
            has_central_config: false,
            central_config_id: null,
            supported_config_version: [2, 5], supported_vtherm_major: 11,
          }
        : undefined;
    const { panel, hass } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.thermostats}`, realThermostats: true, handlers: [located] });
    const areas = { living: { area_id: "living", name: "Living room" }, office: { area_id: "office", name: "Office" } };
    const withDevice = (deviceArea: string) => ({ ...hass, areas, devices: { "device-salon": { area_id: deviceArea } }, entities: { "climate.salon": { area_id: null } } }) as never;
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    panel.hass = withDevice("living");
    await settle(panel);
    const reads = () => hass.callWS.mock.calls.filter(([message]) => (message as Record<string, unknown>)["type"] === "vtherm_dashboard/get_thermostats").length;
    const before = reads();
    // Another state change of Home Assistant, with the same areas: the list is not read again.
    panel.hass = withDevice("living");
    await settle(panel);
    expect(reads()).toBe(before);
    expect(texts(findAll(list.shadowRoot as ShadowRoot, "h3 .area"))).toEqual(["Living room"]);
    // The user moves the device to the office: the server gives the new area.
    area = "office";
    panel.hass = withDevice("office");
    await vi.waitFor(() => expect(texts(findAll(list.shadowRoot as ShadowRoot, "h3 .area"))).toEqual(["Office"]));
    expect(reads()).toBe(before + 1);
  });

  it("shows a message when there is no thermostat", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.thermostats}`, thermostats: [] });
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    expect(find(list.shadowRoot as ShadowRoot, ".empty")?.textContent).toContain("No Versatile Thermostat thermostat is available");
  });

  it("opens a thermostat from the list with a selector first in its menu, and its overview", async () => {
    const { panel } = await mountPanel({ path: `/vtherm/${CORE_TOP_TABS.thermostats}` });
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    findAll<HTMLAnchorElement>(list.shadowRoot as ShadowRoot, "li a")[0]?.click();
    await settle(panel);
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    expect((menu.shadowRoot as ShadowRoot).querySelector("nav")?.firstElementChild?.tagName).toBe("SELECT");
    expect(find(panel.shadowRoot as ShadowRoot, "core-page-thermostat_overview-el")).not.toBeNull();
    expect(thermostats[0]?.id).toBe("climate.salon");
  });
});

describe("the language", () => {
  it("shows the frame in the language of the user", async () => {
    const { panel } = await mountPanel({ language: "fr", thermostats: [], path: `/vtherm/${CORE_TOP_TABS.thermostats}` });
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    expect(find(list.shadowRoot as ShadowRoot, ".empty")?.textContent).toContain("Aucun thermostat");
  });

  it("changes the texts when the user changes language, without reloading", async () => {
    const { panel, hass } = await mountPanel({ thermostats: [], path: `/vtherm/${CORE_TOP_TABS.thermostats}` });
    const list = find(panel.shadowRoot as ShadowRoot, "vtherm-thermostat-list") as HTMLElement;
    expect(find(list.shadowRoot as ShadowRoot, ".empty")?.textContent).toContain("No Versatile");
    panel.hass = { ...hass, language: "de", locale: { language: "de" } } as never;
    await vi.waitFor(() => expect(find(list.shadowRoot as ShadowRoot, ".empty")?.textContent).toContain("Es ist kein"));
  });
});

describe("a panel created again", () => {
  it("shows the plugins again when the user comes back, although the browser does not evaluate their modules twice", async () => {
    // As the browser: a module is evaluated at its first import only, and the same function imports for every panel of the page.
    const evaluated = new Set<string>();
    let browser: ((url: string) => Promise<unknown>) | undefined;
    const importModule = (evaluate: (url: string) => void) =>
      (browser ??= async (url: string) => {
        if (!evaluated.has(url)) {
          evaluated.add(url);
          evaluate(url);
        }
      });
    const first = await mountPanel({ importModule, path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    expect(first.panel.statuses.every((status) => status.state === "loaded")).toBe(true);
    // Home Assistant destroys the panel when the user opens another page, and creates a new one when the user comes back.
    first.panel.remove();
    const second = await mountPanel({ importModule, path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    expect(second.panel.statuses.map((status) => [status.id, status.state])).toEqual(first.panel.statuses.map((status) => [status.id, "loaded"]));
    expect(find(second.panel.shadowRoot as ShadowRoot, "core-general-main-el")).not.toBeNull();
  });
});

describe("the version", () => {
  it("shows the version of the frontend on the panel, and warns when the server has another one", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { panel } = await mountPanel();
    expect(panel.dataset["version"]).toBe(manifest.version);
    expect(warning).not.toHaveBeenCalled();
    cleanup();

    const { hass } = await mountPanel({ plugins: [] });
    expect(hass).toBeDefined();
    warning.mockClear();
    const other = document.createElement("vtherm-dashboard-panel") as typeof panel;
    const answer = { dashboard_version: "9.9.9", plugins: [] };
    other.hass = { language: "en", locale: { language: "en" }, states: {}, callWS: vi.fn().mockResolvedValue(answer) } as never;
    document.body.append(other);
    await vi.waitFor(() => expect(warning).toHaveBeenCalledWith(expect.stringContaining("9.9.9")));
  });
});

describe("the Appearance page", () => {
  // The page of the core plugin, in the group "General settings" of the configuration, before the pages of the dashboard.
  const withAppearance = (): TestPlugin[] => {
    defineCorePages();
    const [core, ...others] = nativePlugins as [UiPluginDefinition, ...UiPluginDefinition[]];
    const appearance = plugin("core", {
      ...core.contributions,
      tab_page: [{ id: APPEARANCE_PAGE_ID, tab: CORE_TOP_TABS.configuration, title: "page.appearance", group: CORE_MENU_GROUPS.settings, component: "core-appearance-page" }],
    });
    return [appearance, ...others].map((definition) => ({ definition }));
  };
  const PATH = `/vtherm/${CORE_TOP_TABS.configuration}/${APPEARANCE_PAGE_ID}`;
  const pageOf = (panel: HTMLElement) => find(panel.shadowRoot as ShadowRoot, "core-appearance-page") as HTMLElement & { updateComplete: Promise<boolean> };
  const radios = (panel: HTMLElement) => findAll<HTMLInputElement>(pageOf(panel).shadowRoot as ShadowRoot, 'input[type="radio"]');
  const activeText = (panel: HTMLElement) => find(pageOf(panel).shadowRoot as ShadowRoot, ".active")?.textContent?.replace(/\s+/g, " ").trim();
  const choose = async (panel: HTMLElement, value: string) => {
    const radio = radios(panel).find((input) => input.value === value) as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    await settle(panel as never);
    await pageOf(panel).updateComplete;
  };

  it("is listed in the group General settings of the configuration", async () => {
    const { panel } = await mountPanel({ plugins: withAppearance(), path: `/vtherm/${CORE_TOP_TABS.configuration}` });
    const menu = find(panel.shadowRoot as ShadowRoot, "vtherm-side-menu") as HTMLElement;
    expect(texts(findAll(menu.shadowRoot as ShadowRoot, "h2"))).toContain("General settings");
    expect(texts(findAll(menu.shadowRoot as ShadowRoot, "a"))).toContain("page.appearance");
  });

  it("offers the VTherm palette and the theme of Home Assistant, in that order, under an accessible name", async () => {
    const { panel } = await mountPanel({ plugins: withAppearance(), path: PATH });
    expect(radios(panel).map((input) => input.value)).toEqual(["vtherm", "home-assistant"]);
    const root = pageOf(panel).shadowRoot as ShadowRoot;
    expect(texts(findAll(root, "label"))).toEqual(["VTherm colors", "Home Assistant theme"]);
    expect(find(root, '[role="radiogroup"] legend')?.textContent?.trim()).toBe("Color theme");
    expect(find(root, ".help")?.textContent).toContain("this browser only");
  });

  it("starts on the VTherm palette, which is the default, and says so in text", async () => {
    const { panel } = await mountPanel({ plugins: withAppearance(), path: PATH });
    expect(panel.getAttribute("appearance")).toBe("vtherm");
    expect(radios(panel).find((input) => input.checked)?.value).toBe("vtherm");
    expect(activeText(panel)).toBe("Active appearance: VTherm colors");
  });

  it("opens from its direct link with the stored appearance selected", async () => {
    window.localStorage.setItem("vtherm_dashboard.appearance", "home-assistant");
    const { panel } = await mountPanel({ plugins: withAppearance(), path: PATH });
    expect(texts(findAll(panel.shadowRoot as ShadowRoot, "vtherm-breadcrumb li"))).toEqual(["Configuration", "page.appearance"]);
    expect(radios(panel).find((input) => input.checked)?.value).toBe("home-assistant");
    expect(activeText(panel)).toBe("Active appearance: Home Assistant theme");
  });

  it("repaints the panel with no reload, keeps the choice and shows it, when the user selects the theme of Home Assistant", async () => {
    const { panel } = await mountPanel({ plugins: withAppearance(), path: PATH });
    await choose(panel, "home-assistant");
    expect(panel.getAttribute("appearance")).toBe("home-assistant");
    expect(window.localStorage.getItem("vtherm_dashboard.appearance")).toBe("home-assistant");
    expect(activeText(panel)).toBe("Active appearance: Home Assistant theme");
    await choose(panel, "vtherm");
    expect(panel.getAttribute("appearance")).toBe("vtherm");
    expect(window.localStorage.getItem("vtherm_dashboard.appearance")).toBe("vtherm");
  });

  it("sends the choice as the event that the panel handles", async () => {
    const { panel } = await mountPanel({ plugins: withAppearance(), path: PATH });
    const received: string[] = [];
    // The panel handles the event and stops it there: it is observed in the capture phase, which comes first.
    panel.addEventListener(APPEARANCE_SELECT_EVENT, (event) => received.push((event as CustomEvent<string>).detail), { capture: true });
    await choose(panel, "home-assistant");
    expect(received).toEqual(["home-assistant"]);
  });

  it("reads the stored choice when the dashboard loads, and ignores an unknown value", async () => {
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
