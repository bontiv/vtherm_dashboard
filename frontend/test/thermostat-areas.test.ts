import { describe, expect, it } from "vitest";

import type { ThermostatEntry } from "../src/config/api.ts";
import type { ThermostatInfo } from "../src/navigation.ts";
import { FLOOR_ICON, floorIcon, groupByArea, groupByFloor, hasFloor, hasNoArea, selectorOptions, toThermostatInfo } from "../src/thermostat-areas.ts";
import type { HassAreas } from "../src/thermostat-areas.ts";

const thermostat = (name: string, areaId: string | null = null, extra: Partial<ThermostatInfo> = {}): ThermostatInfo => ({ id: name.toLowerCase(), name, type: "over_switch", areaId, ...extra });

/** A house with a ground floor (living room, kitchen), a first floor (bedroom) and an office without floor. */
const house: HassAreas = {
  floors: {
    ground: { floor_id: "ground", name: "Ground floor", level: 0 },
    first: { floor_id: "first", name: "First floor", level: 1 },
  },
  areas: {
    living: { area_id: "living", name: "Living room", icon: "mdi:sofa", floor_id: "ground" },
    kitchen: { area_id: "kitchen", name: "Kitchen", floor_id: "ground" },
    bedroom: { area_id: "bedroom", name: "Bedroom", floor_id: "first" },
    office: { area_id: "office", name: "Office", floor_id: null },
  },
};

const summary = (groups: ReturnType<typeof groupByArea>) => groups.map((group) => [group.areaId, group.thermostats.map((item) => item.name)]);

describe("the thermostats grouped by area", () => {
  it("puts the thermostats of one area under that area, ordered by name", () => {
    const groups = groupByArea([thermostat("Window", "living"), thermostat("Fireplace", "living")], house, "en");
    expect(summary(groups)).toEqual([["living", ["Fireplace", "Window"]]]);
    expect(groups[0]).toMatchObject({ name: "Living room", icon: "mdi:sofa", floorName: "Ground floor" });
  });

  it("orders the areas by floor level from the top floor down, then by name, and puts the areas without floor after the floors", () => {
    const groups = groupByArea([thermostat("Desk", "office"), thermostat("Bed", "bedroom"), thermostat("Sofa", "living"), thermostat("Oven", "kitchen")], house, "en");
    expect(summary(groups)).toEqual([
      ["bedroom", ["Bed"]],
      ["kitchen", ["Oven"]],
      ["living", ["Sofa"]],
      ["office", ["Desk"]],
    ]);
    expect(groups.map((group) => group.floorName)).toEqual(["First floor", "Ground floor", "Ground floor", undefined]);
  });

  it("puts the floors without level after the floors with a level, ordered by name", () => {
    const attics: HassAreas = {
      floors: { ...house.floors, loft: { floor_id: "loft", name: "Loft" }, annex: { floor_id: "annex", name: "Annex", level: null } },
      areas: { ...house.areas, studio: { area_id: "studio", name: "Studio", floor_id: "loft" }, shed: { area_id: "shed", name: "Shed", floor_id: "annex" } },
    };
    const groups = groupByArea([thermostat("Easel", "studio"), thermostat("Bench", "shed"), thermostat("Sofa", "living"), thermostat("Desk", "office")], attics, "en");
    expect(groups.map((group) => group.areaId)).toEqual(["living", "shed", "studio", "office"]);
  });

  it("puts the thermostats without area in a last group", () => {
    const groups = groupByArea([thermostat("Towel rail"), thermostat("Sofa", "living"), thermostat("Attic")], house, "en");
    expect(summary(groups)).toEqual([
      ["living", ["Sofa"]],
      [null, ["Attic", "Towel rail"]],
    ]);
    expect(hasNoArea(groups)).toBe(false);
  });

  it("gives one group without area when no thermostat has an area", () => {
    const groups = groupByArea([thermostat("B"), thermostat("A")], house, "en");
    expect(summary(groups)).toEqual([[null, ["A", "B"]]]);
    expect(hasNoArea(groups)).toBe(true);
  });

  it("shows the name that Home Assistant has now, not the one of the list", () => {
    const renamed: HassAreas = { ...house, areas: { ...house.areas, office: { area_id: "office", name: "Parents' office" } } };
    expect(groupByArea([thermostat("Desk", "office", { areaName: "Office" })], renamed, "en")[0]?.name).toBe("Parents' office");
  });

  it("treats a thermostat whose area was deleted as a thermostat without area", () => {
    expect(summary(groupByArea([thermostat("Desk", "removed", { areaName: "Removed" })], house, "en"))).toEqual([[null, ["Desk"]]]);
  });

  it("uses the names of the server when hass does not have the registries of the areas", () => {
    const groups = groupByArea(
      [thermostat("Bed", "bedroom", { areaName: "Bedroom", floorName: "First floor", floorLevel: 1 }), thermostat("Sofa", "living", { areaName: "Living room", floorName: "Ground floor", floorLevel: 0 })],
      {},
      "en",
    );
    expect(groups.map((group) => [group.name, group.floorName])).toEqual([
      ["Bedroom", "First floor"],
      ["Living room", "Ground floor"],
    ]);
  });

  it("orders the names in the language of the user", () => {
    const groups = groupByArea([thermostat("Zoe", "living"), thermostat("Émile", "living"), thermostat("eric", "living")], house, "fr");
    expect(groups[0]?.thermostats.map((item) => item.name)).toEqual(["Émile", "eric", "Zoe"]);
  });
});

describe("the icon of a floor", () => {
  it("is the icon that the user gave to the floor", () => {
    expect(floorIcon("mdi:stairs", 1)).toBe("mdi:stairs");
  });

  it("is the icon of its level, as in Home Assistant, from the basement to the third floor", () => {
    expect([-1, 0, 1, 2, 3].map((level) => floorIcon(null, level))).toEqual([
      "mdi:home-floor-negative-1",
      "mdi:home-floor-0",
      "mdi:home-floor-1",
      "mdi:home-floor-2",
      "mdi:home-floor-3",
    ]);
  });

  it("is a generic floor icon for another level or without level", () => {
    expect(floorIcon(undefined, 7)).toBe(FLOOR_ICON);
    expect(floorIcon("", null)).toBe(FLOOR_ICON);
    expect(floorIcon(undefined, undefined)).toBe(FLOOR_ICON);
  });
});

describe("the thermostats grouped by floor", () => {
  const floorSummary = (groups: ReturnType<typeof groupByFloor>) =>
    groups.map((group) => [group.kind === "floor" ? group.name : group.kind, group.thermostats.map((item) => `${item.areaName ?? "-"}/${item.thermostat.name}`)]);

  it("puts the top floor first", () => {
    const groups = groupByFloor([thermostat("Sofa", "living"), thermostat("Bed", "bedroom")], house, "en");
    expect(floorSummary(groups)).toEqual([
      ["First floor", ["Bedroom/Bed"]],
      ["Ground floor", ["Living room/Sofa"]],
    ]);
    expect(groups.map((group) => group.icon)).toEqual(["mdi:home-floor-1", "mdi:home-floor-0"]);
  });

  it("orders the thermostats of a floor by room, then by name", () => {
    const groups = groupByFloor([thermostat("Window", "living"), thermostat("Radiator", "kitchen"), thermostat("Fireplace", "living")], house, "en");
    expect(floorSummary(groups)).toEqual([["Ground floor", ["Kitchen/Radiator", "Living room/Fireplace", "Living room/Window"]]]);
    expect(groups[0]?.thermostats[1]?.areaIcon).toBe("mdi:sofa");
  });

  it("puts the floors without level after the floors with a level, ordered by name", () => {
    const attics: HassAreas = {
      floors: { ...house.floors, loft: { floor_id: "loft", name: "Loft", icon: "mdi:stairs" }, annex: { floor_id: "annex", name: "Annex", level: null } },
      areas: { ...house.areas, studio: { area_id: "studio", name: "Studio", floor_id: "loft" }, shed: { area_id: "shed", name: "Shed", floor_id: "annex" } },
    };
    const groups = groupByFloor([thermostat("Easel", "studio"), thermostat("Bench", "shed"), thermostat("Sofa", "living")], attics, "en");
    expect(groups.map((group) => [group.name, group.icon])).toEqual([
      ["Ground floor", "mdi:home-floor-0"],
      ["Annex", FLOOR_ICON],
      ["Loft", "mdi:stairs"],
    ]);
  });

  it("puts the areas without floor after the floors, and the thermostats without area last", () => {
    const groups = groupByFloor([thermostat("Attic"), thermostat("Desk", "office"), thermostat("Sofa", "living")], house, "en");
    expect(floorSummary(groups)).toEqual([
      ["Ground floor", ["Living room/Sofa"]],
      ["no-floor", ["Office/Desk"]],
      ["no-area", ["-/Attic"]],
    ]);
    expect(hasFloor(groups)).toBe(true);
  });

  it("has no floor when no area of the thermostats is on a floor", () => {
    const groups = groupByFloor([thermostat("Desk", "office"), thermostat("Attic")], house, "en");
    expect(groups.map((group) => group.kind)).toEqual(["no-floor", "no-area"]);
    expect(hasFloor(groups)).toBe(false);
  });

  it("uses the names and the levels of the server when hass does not have the registries", () => {
    const groups = groupByFloor(
      [thermostat("Sofa", "living", { areaName: "Living room", floorName: "Ground floor", floorLevel: 0 }), thermostat("Bed", "bedroom", { areaName: "Bedroom", floorName: "First floor", floorLevel: 1 })],
      {},
      "en",
    );
    expect(floorSummary(groups)).toEqual([
      ["First floor", ["Bedroom/Bed"]],
      ["Ground floor", ["Living room/Sofa"]],
    ]);
    expect(groups[0]?.icon).toBe("mdi:home-floor-1");
  });

  it("shows the name and the icon that Home Assistant has now for a floor", () => {
    const renamed: HassAreas = { ...house, floors: { ...house.floors, first: { floor_id: "first", name: "Upstairs", level: 1, icon: "mdi:stairs-up" } } };
    expect(groupByFloor([thermostat("Bed", "bedroom")], renamed, "en").map((group) => [group.name, group.icon])).toEqual([["Upstairs", "mdi:stairs-up"]]);
  });
});

describe("the selector of thermostats", () => {
  it("orders the thermostats by area, from the top floor down, and labels them with their area", () => {
    const options = selectorOptions([thermostat("Bed", "bedroom"), thermostat("Attic"), thermostat("Sofa", "living")], house, "en");
    expect(options.map((option) => option.label)).toEqual(["Bedroom · Bed", "Living room · Sofa", "Attic"]);
  });
});

describe("the thermostat of the list of the server", () => {
  it("keeps the device and the area", () => {
    const entry: ThermostatEntry = {
      id: "a",
      name: "Sofa",
      type: "over_climate",
      read_only: false,
      device_id: "device-a",
      climate_entity_id: "climate.sofa",
      area_id: "living",
      area_name: "Living room",
      floor_name: "Ground floor",
      floor_level: 0,
    };
    expect(toThermostatInfo(entry)).toEqual({
      id: "a",
      name: "Sofa",
      type: "over_climate",
      deviceId: "device-a",
      climateEntityId: "climate.sofa",
      areaId: "living",
      areaName: "Living room",
      floorName: "Ground floor",
      floorLevel: 0,
    });
  });
});
