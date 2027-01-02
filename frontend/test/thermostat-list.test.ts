// @vitest-environment happy-dom
/** The list of the thermostats grouped by floor or by area of Home Assistant, and the selector of the menu ordered by area. */
import type { Hass } from "@vtherm/dashboard-sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { VThermSideMenu } from "../src/components/side-menu.ts";
import { GROUPING_STORAGE_KEY, VThermThermostatList } from "../src/components/thermostat-list.ts";
import type { ThermostatInfo } from "../src/navigation.ts";

const house = {
  language: "en",
  locale: { language: "en" },
  floors: {
    ground: { floor_id: "ground", name: "Ground floor", level: 0 },
    first: { floor_id: "first", name: "First floor", level: 1 },
  },
  areas: {
    living: { area_id: "living", name: "Living room", icon: "mdi:sofa", floor_id: "ground" },
    bedroom: { area_id: "bedroom", name: "Bedroom", floor_id: "first" },
  },
} as unknown as Hass;

const thermostats: readonly ThermostatInfo[] = [
  { id: "bed", name: "Bed", type: "over_valve", areaId: "bedroom", deviceId: "device-bed" },
  { id: "towel", name: "Towel rail", type: "over_switch", areaId: null, deviceId: "device-towel" },
  { id: "sofa", name: "Sofa", type: "over_climate", areaId: "living", deviceId: "device-sofa" },
  { id: "attic", name: "Attic", type: "over_switch", areaId: null, deviceId: null },
];

const mounted: HTMLElement[] = [];

async function mountList(items: readonly ThermostatInfo[] = thermostats, hass: Hass = house): Promise<VThermThermostatList> {
  const element = document.createElement("vtherm-thermostat-list") as VThermThermostatList;
  element.thermostats = items;
  element.hass = hass;
  document.body.append(element);
  mounted.push(element);
  await element.updateComplete;
  return element;
}

const shadow = (element: HTMLElement) => element.shadowRoot as ShadowRoot;
const headings = (element: HTMLElement) => [...shadow(element).querySelectorAll("h3")].map((heading) => heading.textContent?.replace(/\s+/g, " ").trim());
const names = (element: HTMLElement) => [...shadow(element).querySelectorAll(".name")].map((name) => name.textContent);

afterEach(() => {
  mounted.splice(0).forEach((element) => element.remove());
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("the list of the thermostats by area", () => {
  beforeEach(() => {
    window.localStorage.setItem(GROUPING_STORAGE_KEY, "area");
  });

  it("groups the thermostats by area, ordered by floor from the top floor down, with the thermostats without area at the end", async () => {
    const list = await mountList();
    expect(headings(list)).toEqual(["Bedroom First floor", "Living room Ground floor", "No area"]);
    expect(names(list)).toEqual(["Bed", "Sofa", "Attic", "Towel rail"]);
  });

  it("shows no link to give an area to the thermostats without area", async () => {
    const list = await mountList();
    expect(shadow(list).querySelector('a[href^="/config/devices/device/"]')).toBeNull();
    expect(shadow(list).textContent).not.toContain("Assign an area");
  });

  it("shows the new name of an area that Home Assistant renamed, without reading the list again", async () => {
    const list = await mountList();
    list.hass = { ...house, areas: { ...(house as unknown as { areas: object }).areas, bedroom: { area_id: "bedroom", name: "Parents' room", floor_id: "first" } } } as unknown as Hass;
    await list.updateComplete;
    expect(headings(list)).toContain("Parents' room First floor");
  });

  it("shows the list by name, without heading and without choice, when no thermostat has an area", async () => {
    const list = await mountList([
      { id: "b", name: "B", type: "over_switch", areaId: null },
      { id: "a", name: "A", type: "over_switch", areaId: null },
    ]);
    expect(headings(list)).toEqual([]);
    expect(shadow(list).querySelector(".grouping")).toBeNull();
    expect(names(list)).toEqual(["A", "B"]);
  });
});

describe("the choice of the order of the list", () => {
  const choose = async (list: VThermThermostatList, grouping: string) => {
    shadow(list).querySelector<HTMLElement>(`[data-grouping="${grouping}"]`)?.click();
    await list.updateComplete;
  };

  it("orders the thermostats by name when the user asks, and keeps the choice", async () => {
    const list = await mountList();
    const group = shadow(list).querySelector(".grouping");
    expect(group?.getAttribute("role")).toBe("radiogroup");
    expect(shadow(list).querySelector('[data-grouping="floor"]')?.getAttribute("aria-checked")).toBe("true");
    await choose(list, "name");
    expect(headings(list)).toEqual([]);
    expect(names(list)).toEqual(["Attic", "Bed", "Sofa", "Towel rail"]);
    expect(shadow(list).querySelector('[data-grouping="name"]')?.getAttribute("aria-checked")).toBe("true");
    expect(window.localStorage.getItem(GROUPING_STORAGE_KEY)).toBe("name");
    // The user comes back to the tab: the list is still by name.
    const again = await mountList();
    expect(headings(again)).toEqual([]);
    await choose(again, "area");
    expect(headings(again)).toHaveLength(3);
  });

  it("groups by floor and lets the user choose for the time of the page when the browser refuses the storage", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const list = await mountList();
    expect(headings(list)).toEqual(["First floor", "Ground floor", "No area"]);
    await choose(list, "name");
    expect(headings(list)).toEqual([]);
  });

  it("offers the order by floor first, and opens by floor when the user never chose", async () => {
    const list = await mountList();
    expect([...shadow(list).querySelectorAll("[data-grouping]")].map((button) => button.getAttribute("data-grouping"))).toEqual(["floor", "area", "name"]);
    expect(shadow(list).querySelector('[data-grouping="floor"]')?.getAttribute("aria-checked")).toBe("true");
    expect(headings(list)).toEqual(["First floor", "Ground floor", "No area"]);
  });

  it("keeps the order by area that the user chose before the order by floor existed", async () => {
    window.localStorage.setItem(GROUPING_STORAGE_KEY, "area");
    const list = await mountList();
    expect(shadow(list).querySelector('[data-grouping="area"]')?.getAttribute("aria-checked")).toBe("true");
    expect(headings(list)).toEqual(["Bedroom First floor", "Living room Ground floor", "No area"]);
  });

  it("reads an unknown stored order as the order by floor", async () => {
    window.localStorage.setItem(GROUPING_STORAGE_KEY, "room");
    const list = await mountList();
    expect(shadow(list).querySelector('[data-grouping="floor"]')?.getAttribute("aria-checked")).toBe("true");
  });

  it("shows the list by area, without the order by floor, when no area is on a floor, and keeps the stored choice", async () => {
    window.localStorage.setItem(GROUPING_STORAGE_KEY, "floor");
    const flat = { ...house, floors: {}, areas: { living: { area_id: "living", name: "Living room" }, bedroom: { area_id: "bedroom", name: "Bedroom" } } } as unknown as Hass;
    const list = await mountList(thermostats, flat);
    expect([...shadow(list).querySelectorAll("[data-grouping]")].map((button) => button.getAttribute("data-grouping"))).toEqual(["area", "name"]);
    expect(shadow(list).querySelector('[data-grouping="area"]')?.getAttribute("aria-checked")).toBe("true");
    expect(headings(list)).toEqual(["Bedroom", "Living room", "No area"]);
    expect(window.localStorage.getItem(GROUPING_STORAGE_KEY)).toBe("floor");
    // The floors come back in Home Assistant: so does the list by floor.
    list.hass = house;
    await list.updateComplete;
    expect(headings(list)).toEqual(["First floor", "Ground floor", "No area"]);
  });

  it("lets the cards of the thermostats shrink to the width of a phone, and the long names of areas wrap", async () => {
    const css = (VThermThermostatList.styles as unknown as { cssText: string }[]).map((style) => style.cssText).join("");
    expect(css).toContain("minmax(min(240px, 100%), 1fr)");
    const list = await mountList();
    const titles = [...shadow(list).querySelectorAll("h3 .area, h3 .floor-name")];
    expect(titles).toHaveLength(3);
    expect(titles.every((title) => title.classList.contains("breakable"))).toBe(true);
  });
});

describe("the list of the thermostats by floor", () => {
  const withOffice = {
    ...house,
    areas: {
      ...(house as unknown as { areas: object }).areas,
      office: { area_id: "office", name: "Office", icon: "mdi:desk" },
      kitchen: { area_id: "kitchen", name: "Kitchen", floor_id: "ground" },
    },
  } as unknown as Hass;
  const items: readonly ThermostatInfo[] = [
    ...thermostats,
    { id: "desk", name: "Desk", type: "over_switch", areaId: "office" },
    { id: "radiator", name: "Radiator", type: "over_switch", areaId: "kitchen" },
  ];
  const rooms = (element: HTMLElement) =>
    [...shadow(element).querySelectorAll("a.tile:not(.new)")].map((tile) => `${tile.querySelector(".name")?.textContent}:${tile.querySelector(".room")?.textContent?.trim() ?? "-"}`);
  const iconOf = (element: Element | null | undefined) => (element as (HTMLElement & { icon: string }) | null | undefined)?.icon;

  it("has a heading per floor from the top floor down, with its icon, then No floor, then No area", async () => {
    const list = await mountList(items, withOffice);
    expect(headings(list)).toEqual(["First floor", "Ground floor", "No floor", "No area"]);
    expect([...shadow(list).querySelectorAll("h3 ha-icon")].map(iconOf)).toEqual(["mdi:home-floor-1", "mdi:home-floor-0", "mdi:layers-off-outline", "mdi:home-outline"]);
  });

  it("orders the thermostats of a floor by room, then by name, and shows the room on each tile", async () => {
    const list = await mountList(items, withOffice);
    expect(rooms(list)).toEqual(["Bed:Bedroom", "Radiator:Kitchen", "Sofa:Living room", "Desk:Office", "Attic:-", "Towel rail:-"]);
    const sofa = [...shadow(list).querySelectorAll("a.tile")].find((tile) => tile.querySelector(".name")?.textContent === "Sofa");
    expect(iconOf(sofa?.querySelector(".room ha-icon"))).toBe("mdi:sofa");
    expect([...shadow(list).querySelectorAll("a.tile")].at(-1)?.classList.contains("new")).toBe(true);
  });

  it("shows the room on the tiles in the list by floor only", async () => {
    const list = await mountList(items, withOffice);
    (shadow(list).querySelector('[data-grouping="area"]') as HTMLElement).click();
    await list.updateComplete;
    expect(shadow(list).querySelector(".room")).toBeNull();
    (shadow(list).querySelector('[data-grouping="name"]') as HTMLElement).click();
    await list.updateComplete;
    expect(shadow(list).querySelector(".room")).toBeNull();
  });

  it("shows the new name and icon of a floor, and the new name of a room, that Home Assistant changed", async () => {
    const list = await mountList();
    list.hass = {
      ...house,
      floors: { ...(house as unknown as { floors: object }).floors, first: { floor_id: "first", name: "Upstairs", level: 1, icon: "mdi:stairs-up" } },
      areas: { ...(house as unknown as { areas: object }).areas, bedroom: { area_id: "bedroom", name: "Parents' room", floor_id: "first" } },
    } as unknown as Hass;
    await list.updateComplete;
    expect(headings(list)[0]).toBe("Upstairs");
    expect(iconOf(shadow(list).querySelector("h3 ha-icon"))).toBe("mdi:stairs-up");
    expect(rooms(list)[0]).toBe("Bed:Parents' room");
  });

  it("lets the room of a tile wrap on a phone", () => {
    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    expect(css).toMatch(/\.room\s*\{[^}]*overflow-wrap: anywhere/);
  });
});

describe("the selector of thermostats of the menu", () => {
  it("orders the thermostats by area, from the top floor down, and names them with their area", async () => {
    const menu = document.createElement("vtherm-side-menu") as VThermSideMenu;
    menu.thermostats = thermostats;
    menu.hass = house;
    menu.selected = "sofa";
    document.body.append(menu);
    mounted.push(menu);
    await menu.updateComplete;
    const options = [...shadow(menu).querySelectorAll("option")].map((option) => option.textContent);
    expect(options).toEqual(["Bedroom · Bed", "Living room · Sofa", "Attic", "Towel rail"]);
  });
});

describe("the tiles of the thermostats", () => {
  const live = (states: Record<string, { state: string; attributes: Record<string, unknown> }>) =>
    ({ ...house, config: { unit_system: { temperature: "°C" } }, states }) as unknown as Hass;
  const salon: ThermostatInfo = { id: "salon", name: "Salon", type: "over_switch", areaId: "living", climateEntityId: "climate.salon" };
  const heating = { state: "heat", attributes: { current_temperature: 19.5, temperature: 21, hvac_action: "heating", preset_mode: "comfort" } };
  const tile = (list: HTMLElement, name: string) => [...shadow(list).querySelectorAll<HTMLElement>("a.tile")].find((link) => link.querySelector(".name")?.textContent === name) as HTMLElement;

  it("show the temperature of the room and the setpoint, the action with its dot, the preset and the icon of the type", async () => {
    const list = await mountList([salon], live({ "climate.salon": heating }));
    const salonTile = tile(list, "Salon");
    expect(salonTile.querySelector(".temperatures")?.textContent?.replace(/\s+/g, " ").trim()).toBe("19.5 °C → 21 °C");
    expect(salonTile.querySelector(".action")?.textContent?.trim()).toBe("Heating");
    expect(salonTile.querySelector(".dot.heating")).not.toBeNull();
    expect(salonTile.querySelector(".preset")?.textContent).toBe("Comfort");
    expect((salonTile.querySelector("ha-icon") as HTMLElement & { icon: string }).icon).toBe("mdi:toggle-switch-variant");
    expect(salonTile.getAttribute("href")).toBe("/vtherm/core.top.thermostats/salon");
  });

  it("follow the state of the climate entity live", async () => {
    const list = await mountList([salon], live({ "climate.salon": heating }));
    list.hass = live({ "climate.salon": { ...heating, attributes: { ...heating.attributes, current_temperature: 20.2, hvac_action: "idle" } } });
    await list.updateComplete;
    expect(tile(list, "Salon").querySelector(".temperatures")?.textContent).toContain("20.2 °C");
    expect(tile(list, "Salon").querySelector(".action")?.textContent?.trim()).toBe("Idle");
  });

  it("say unavailable when the entity is unavailable or unknown, and stay links", async () => {
    const lost: ThermostatInfo = { id: "lost", name: "Lost", type: "over_valve", areaId: "living", climateEntityId: "climate.lost" };
    const list = await mountList([salon, lost], live({ "climate.salon": { state: "unavailable", attributes: {} } }));
    for (const name of ["Salon", "Lost"]) {
      expect(tile(list, name).querySelector(".unavailable")?.textContent).toBe("Unavailable");
      expect(tile(list, name).querySelector(".type")).not.toBeNull();
      expect(tile(list, name).getAttribute("href")).not.toBeNull();
    }
  });

  it("are grouped by area, and end with the tile New thermostat, by area as by name", async () => {
    const list = await mountList(thermostats, live({}));
    const last = [...shadow(list).querySelectorAll("a.tile")].at(-1);
    expect(last?.classList.contains("new")).toBe(true);
    expect(last?.getAttribute("href")).toBe("/vtherm/core.top.thermostats/new");
    expect(shadow(list).querySelectorAll("section ul.tiles a.tile:not(.new)").length).toBe(4);
    (shadow(list).querySelector('[data-grouping="name"]') as HTMLElement).click();
    await list.updateComplete;
    expect([...shadow(list).querySelectorAll("a.tile")].at(-1)?.classList.contains("new")).toBe(true);
    expect(shadow(list).querySelectorAll("h3").length).toBe(0);
  });

  it("offer the tile New thermostat when there is no thermostat yet", async () => {
    const list = await mountList([], live({}));
    expect(shadow(list).querySelector("a.tile.new")?.getAttribute("href")).toBe("/vtherm/core.top.thermostats/new");
  });

  it("wrap on a phone: one column of tiles that take the width", () => {
    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    expect(css).toMatch(/grid-template-columns: repeat\(auto-fill, minmax\(min\(240px, 100%\), 1fr\)\)/);
    expect(css).toMatch(/\.name\s*\{[^}]*overflow-wrap: anywhere/);
  });

  it("maps active HVAC actions to heating, cooling, and fan animations", async () => {
    const heat: ThermostatInfo = { ...salon, id: "heat", name: "Heat", climateEntityId: "climate.heat" };
    const preheat: ThermostatInfo = { ...salon, id: "preheat", name: "Preheat", climateEntityId: "climate.preheat" };
    const cool: ThermostatInfo = { ...salon, id: "cool", name: "Cool", climateEntityId: "climate.cool" };
    const fan: ThermostatInfo = { ...salon, id: "fan", name: "Fan", climateEntityId: "climate.fan" };
    const fanOnly: ThermostatInfo = { ...salon, id: "fan-only", name: "Fan only", climateEntityId: "climate.fan-only" };
    const list = await mountList(
      [heat, preheat, cool, fan, fanOnly],
      live({
        "climate.heat": { state: "heat", attributes: { hvac_action: "heating" } },
        "climate.preheat": { state: "heat", attributes: { hvac_action: "preheating" } },
        "climate.cool": { state: "cool", attributes: { hvac_action: "cooling" } },
        "climate.fan": { state: "fan", attributes: { hvac_action: "fan" } },
        "climate.fan-only": { state: "fan_only", attributes: { hvac_action: "fan_only" } },
      }),
    );
    expect(tile(list, "Heat").querySelector("holm-fx-card")?.getAttribute("data-ambiance")).toBe("flammes");
    expect(tile(list, "Preheat").querySelector("holm-fx-card")?.getAttribute("data-ambiance")).toBe("flammes");
    expect(tile(list, "Cool").querySelector("holm-fx-card")?.getAttribute("data-ambiance")).toBe("givre");
    expect(tile(list, "Fan").querySelector("holm-fx-card")?.getAttribute("data-ambiance")).toBe("vent");
    expect(tile(list, "Fan only").querySelector("holm-fx-card")?.getAttribute("data-ambiance")).toBe("vent");
  });

  it("does not animate idle, off, unavailable, unknown, or alert states", async () => {
    const idle: ThermostatInfo = { ...salon, id: "idle", name: "Idle", climateEntityId: "climate.idle" };
    const off: ThermostatInfo = { ...salon, id: "off", name: "Off", climateEntityId: "climate.off" };
    const unavailable: ThermostatInfo = { ...salon, id: "unavailable", name: "Unavailable", climateEntityId: "climate.unavailable" };
    const alert: ThermostatInfo = { ...salon, id: "alert", name: "Alert", climateEntityId: "climate.alert" };
    const list = await mountList(
      [idle, off, unavailable, alert],
      live({
        "climate.idle": { state: "heat", attributes: { hvac_action: "idle" } },
        "climate.off": { state: "off", attributes: { hvac_action: "heating" } },
        "climate.unavailable": { state: "unavailable", attributes: { hvac_action: "heating" } },
        "climate.alert": { state: "heat", attributes: { hvac_action: "heating", heating_failure_detection_manager: { heating_failure_state: "on" } } },
      }),
    );
    for (const name of ["Idle", "Off", "Unavailable", "Alert"]) {
      const card = tile(list, name).querySelector("ha-card, div.tile-card");
      expect(card?.querySelector("holm-fx-card")).toBeNull();
    }
  });

  it("keeps the thermostat tile without an active animation when its HVAC action is null", async () => {
    const list = await mountList([salon], live({ "climate.salon": { state: "heat", attributes: { hvac_action: null } } }));
    const card = tile(list, "Salon").querySelector("ha-card, div.tile-card") as HTMLElement;
    expect(card.classList.contains("mode-heat")).toBe(true);
    expect(card.classList.contains("action-heating")).toBe(false);
    expect(card.querySelector("holm-fx-card")).toBeNull();
  });

  it("can disable active HVAC animations and keeps the reduced-motion CSS guard", async () => {
    const list = await mountList([salon], live({ "climate.salon": heating }));
    list.hvacAnimations = false;
    await list.updateComplete;
    expect(tile(list, "Salon").querySelector("holm-fx-card")).toBeNull();

    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    expect(css).toMatch(/\.tile-card > holm-fx-card\s*\{[^}]*position: absolute[^}]*z-index: 0/);
    expect(css).toMatch(/\.tile-card > \*\s*\{[^}]*z-index: 1/);
  });

  it("carry the mode on the top border and the action in the background, on two separate channels", async () => {
    const list = await mountList([salon], live({ "climate.salon": heating }));
    const card = tile(list, "Salon").querySelector("ha-card, div.tile-card") as HTMLElement;
    expect(card.classList.contains("mode-heat")).toBe(true);
    expect(card.classList.contains("action-heating")).toBe(true);
    expect(tile(list, "Salon").querySelector(".dot.heating")).not.toBeNull();
  });

  it("keep the mode on the border when the setpoint is reached, so the intent and the activity read separately", async () => {
    const list = await mountList([salon], live({ "climate.salon": { ...heating, attributes: { ...heating.attributes, hvac_action: "idle" } } }));
    const card = tile(list, "Salon").querySelector("ha-card, div.tile-card") as HTMLElement;
    expect(card.classList.contains("mode-heat")).toBe(true);
    expect(card.classList.contains("action-neutral")).toBe(true);
    expect(tile(list, "Salon").querySelector(".action")?.textContent?.trim()).toBe("Idle");
  });

  it("mark the cool mode in blue, another active mode in green, and the off mode in grey", async () => {
    const cool: ThermostatInfo = { ...salon, id: "cool", name: "Cool", climateEntityId: "climate.cool" };
    const auto: ThermostatInfo = { ...salon, id: "auto", name: "Auto", climateEntityId: "climate.auto" };
    const off: ThermostatInfo = { ...salon, id: "off", name: "Off", climateEntityId: "climate.off" };
    const list = await mountList(
      [cool, auto, off],
      live({
        "climate.cool": { state: "cool", attributes: { hvac_action: "cooling" } },
        "climate.auto": { state: "auto", attributes: { hvac_action: "idle" } },
        "climate.off": { state: "off", attributes: {} },
      }),
    );
    const cardOf = (name: string) => tile(list, name).querySelector("ha-card, div.tile-card") as HTMLElement;
    expect(cardOf("Cool").classList.contains("mode-cool")).toBe(true);
    expect(cardOf("Cool").classList.contains("action-cooling")).toBe(true);
    expect(cardOf("Auto").classList.contains("mode-active")).toBe(true);
    expect(cardOf("Off").classList.contains("mode-off")).toBe(true);
    expect(cardOf("Off").classList.contains("action-off")).toBe(true);
  });

  it("give the tile New thermostat and the cards without ha-card the same top border", async () => {
    const list = await mountList([], live({}));
    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    // Without ha-card the border shorthand resets every side, so the fallback restores the top border of the mode.
    expect(css).toMatch(/\.tile-card\s*\{[^}]*border-top-width: 3px/);
    expect(css).toMatch(/div\.tile-card\s*\{[^}]*border-top: 3px solid var\(--vtherm-mode-off\)/);
    // The hover keeps the top border of the mode and accents the three other sides.
    expect(css).toMatch(/a\.tile:hover \.tile-card\s*\{[^}]*border-left-color: var\(--primary-color\)/);
    expect(css).toMatch(/a\.tile\.new \.tile-card\s*\{[^}]*border-top: 3px dashed var\(--primary-color\)/);
    expect(shadow(list).querySelector("a.tile.new ha-card, a.tile.new div.tile-card")).not.toBeNull();
  });

  it("highlights a thermostat in safety mode with an error border and alert badge even when off", async () => {
    const list = await mountList(
      [salon],
      live({
        "climate.salon": {
          state: "off",
          attributes: {
            current_temperature: 19.9,
            temperature: 19,
            preset_mode: "safety",
            safety_manager: { safety_state: "on" },
            specific_states: { messages: ["safety_detected", "hvac_off_safety_detection"] },
          },
        },
      }),
    );
    const salonTile = tile(list, "Salon");
    const card = salonTile.querySelector("ha-card, div.tile-card") as HTMLElement;
    expect(card.classList.contains("action-off")).toBe(true);
    expect(card.classList.contains("alert-error")).toBe(true);
    const alertsList = salonTile.querySelector("ul.tile-alerts");
    expect(alertsList?.getAttribute("role")).toBe("alert");
    const items = [...salonTile.querySelectorAll<HTMLElement>("li.tile-alert")];
    expect(items).toHaveLength(1);
    expect(items[0]?.dataset["code"]).toBe("safety_detected");
    expect(items[0]?.classList.contains("severity-error")).toBe(true);
    expect(items[0]?.textContent?.trim()).toBe("Safety mode active");
    expect((items[0]?.querySelector("ha-icon") as HTMLElement & { icon: string }).icon).toBe("mdi:shield-alert");
    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    expect(css).toContain(".tile-card.action-off:not(.alert-error):not(.alert-warning)");
  });

  it("highlights heating failure, cooling failure, and unavailable equipment as error alerts", async () => {
    const bath: ThermostatInfo = { ...salon, id: "bath", name: "Bath", climateEntityId: "climate.bath" };
    const clara: ThermostatInfo = { ...salon, id: "clara", name: "Clara", climateEntityId: "climate.clara" };
    const list = await mountList(
      [salon, bath, clara],
      live({
        "climate.salon": { state: "heat", attributes: { heating_failure_detection_manager: { heating_failure_state: "on" } } },
        "climate.bath": { state: "off", attributes: { heating_failure_detection_manager: { cooling_failure_state: "on" } } },
        "climate.clara": { state: "heat", attributes: { specific_states: { unavailable_underlying_entities: ["switch.clara"] } } },
      }),
    );
    expect(tile(list, "Salon").querySelector(".tile-card")?.classList.contains("alert-error")).toBe(true);
    expect(tile(list, "Salon").querySelector('li.tile-alert[data-code="heating_failure"]')?.textContent?.trim()).toBe("Heating failure");
    expect(tile(list, "Bath").querySelector(".tile-card")?.classList.contains("alert-error")).toBe(true);
    expect(tile(list, "Bath").querySelector('li.tile-alert[data-code="cooling_failure"]')?.textContent?.trim()).toBe("Cooling failure");
    expect(tile(list, "Clara").querySelector(".tile-card")?.classList.contains("alert-error")).toBe(true);
    expect(tile(list, "Clara").querySelector('li.tile-alert[data-code="underlying_unavailable"]')?.textContent?.trim()).toBe("Equipment unavailable");
  });

  it("uses a warning border for warning-only alerts and promotes to error on mixed severities", async () => {
    const mixed: ThermostatInfo = { ...salon, id: "mixed", name: "Mixed", climateEntityId: "climate.mixed" };
    const list = await mountList(
      [salon, mixed],
      live({
        "climate.salon": { state: "heat", attributes: { is_ready: false, specific_states: { messages: ["overpowering_detected"], inhibition: { inhibited: true } } } },
        "climate.mixed": {
          state: "heat",
          attributes: {
            heating_failure_detection_manager: { heating_failure_state: "on" },
            specific_states: { messages: ["overpowering_detected"] },
          },
        },
      }),
    );
    const warnCard = tile(list, "Salon").querySelector(".tile-card") as HTMLElement;
    expect(warnCard.classList.contains("alert-warning")).toBe(true);
    expect(warnCard.classList.contains("alert-error")).toBe(false);
    expect([...tile(list, "Salon").querySelectorAll<HTMLElement>("li.tile-alert")].map((item) => item.dataset["code"])).toEqual([
      "overpowering_detected",
      "not_ready",
      "inhibition",
    ]);

    const mixedCard = tile(list, "Mixed").querySelector(".tile-card") as HTMLElement;
    expect(mixedCard.classList.contains("alert-error")).toBe(true);
    expect([...tile(list, "Mixed").querySelectorAll<HTMLElement>("li.tile-alert")].map((item) => [item.dataset["code"], item.classList.contains("severity-error")])).toEqual([
      ["heating_failure", true],
      ["overpowering_detected", false],
    ]);
  });

  it("ignores informational messages on tiles and wraps alert badges on narrow screens", async () => {
    const list = await mountList(
      [salon],
      live({
        "climate.salon": {
          ...heating,
          attributes: { ...heating.attributes, specific_states: { messages: ["target_temp_window_eco", "target_temp_activity_detected"] } },
        },
      }),
    );
    const salonTile = tile(list, "Salon");
    expect(salonTile.querySelector(".tile-card")?.classList.contains("alert-error")).toBe(false);
    expect(salonTile.querySelector(".tile-card")?.classList.contains("alert-warning")).toBe(false);
    expect(salonTile.querySelector("ul.tile-alerts")).toBeNull();
    const css = (VThermThermostatList.styles as unknown as { cssText?: string }[]).map((style) => style.cssText ?? "").join("\n");
    expect(css).toMatch(/li\.tile-alert\s*\{[^}]*overflow-wrap: anywhere/);
  });
});
