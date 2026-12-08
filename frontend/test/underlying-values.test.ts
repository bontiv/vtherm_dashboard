/** The settings that Versatile Thermostat stores as one value per underlying device, read into cards and written back. */
import { describe, expect, it } from "vitest";

import {
  PER_DEVICE_GROUPS,
  degreesByUnderlying,
  entitiesByUnderlying,
  isPartlySet,
  missingPerDevice,
  perDeviceGroupOf,
  perDeviceKeysOf,
  storedDegrees,
  storedEntities,
  underlyingsOf,
} from "../src/native/underlying-values.ts";

const CLIMATE = { thermostat_type: "thermostat_over_climate", auto_regulation_mode: "auto_regulation_valve", underlying_entity_ids: ["climate.a", "climate.b"] };
const VALVE = { thermostat_type: "thermostat_over_valve", underlying_entity_ids: ["number.v1", "number.v2", "number.v3"] };

describe("the entities of the cards", () => {
  it("keeps each entity at the position of its device, with null for an empty card", () => {
    expect(entitiesByUnderlying(["number.a"], 3)).toEqual(["number.a", null, null]);
    expect(entitiesByUnderlying([null, "number.b"], 2)).toEqual([null, "number.b"]);
    expect(entitiesByUnderlying(undefined, 2)).toEqual([null, null]);
    expect(entitiesByUnderlying(["", " number.c "], 2)).toEqual([null, "number.c"]);
  });

  it("gives extra cards for stored entities beyond the devices", () => {
    expect(entitiesByUnderlying(["number.a", "number.b", "number.c"], 2)).toEqual(["number.a", "number.b", "number.c"]);
  });

  it("stores no entity as an empty list, and keeps the holes so that the save refuses them", () => {
    expect(storedEntities([null, null], 2)).toEqual([]);
    expect(storedEntities(["number.a", null], 2)).toEqual(["number.a", null]);
    expect(storedEntities([null, "number.b"], 2)).toEqual([null, "number.b"]);
  });

  it("drops the empty extra cards after the devices", () => {
    expect(storedEntities(["number.a", "number.b", null], 2)).toEqual(["number.a", "number.b"]);
    expect(storedEntities(["number.a", "number.b", "number.c"], 2)).toEqual(["number.a", "number.b", "number.c"]);
  });
});

describe("the openings of the cards", () => {
  it("reads the integers separated by commas, one per card", () => {
    expect(degreesByUnderlying("20,25,30", 3)).toEqual([20, 25, 30]);
    expect(degreesByUnderlying(" 20 , 25 ", 3)).toEqual([20, 25, undefined]);
    expect(degreesByUnderlying("", 2)).toEqual([undefined, undefined]);
    expect(degreesByUnderlying(null, 2)).toEqual([undefined, undefined]);
    expect(degreesByUnderlying(15, 2)).toEqual([15, undefined]);
  });

  it("gives extra cards for values beyond the devices", () => {
    expect(degreesByUnderlying("80,85,90", 2)).toEqual([80, 85, 90]);
  });

  it("cannot read a decimal, a word or an empty item, which are shown as they are", () => {
    expect(degreesByUnderlying("5.5", 2)).toBeUndefined();
    expect(degreesByUnderlying("5,5.5", 2)).toBeUndefined();
    expect(degreesByUnderlying("a,b", 2)).toBeUndefined();
    expect(degreesByUnderlying("20,,30", 3)).toBeUndefined();
    expect(degreesByUnderlying(["20"], 1)).toBeUndefined();
  });

  it("writes the integers back, separated by commas", () => {
    expect(storedDegrees([20, 25, 30], [0, 0, 0])).toBe("20,25,30");
    expect(storedDegrees(degreesByUnderlying("20,25,30", 3) ?? [], [0, 0, 0])).toBe("20,25,30");
  });

  it("fills an empty card between filled ones with its default", () => {
    expect(storedDegrees([20, undefined, 30], [0, 0, 0])).toBe("20,0,30");
    expect(storedDegrees([80, undefined, 90], [100, 70, 100])).toBe("80,70,90");
  });

  it("drops the empty cards at the end, which take the default of Versatile Thermostat", () => {
    expect(storedDegrees([80, undefined, undefined], [100, 100, 100])).toBe("80");
    expect(storedDegrees([undefined, undefined], [0, 0])).toBe("");
  });
});

describe("the tabs with cards", () => {
  it("are the valve regulation, the underlyings of a thermostat over a valve and the synchronization", () => {
    expect(PER_DEVICE_GROUPS.map((group) => group.tab)).toEqual(["valve_regulation", "type", "sync_device_internal_temp"]);
    expect([...perDeviceKeysOf("valve_regulation", CLIMATE)]).toEqual(["opening_degree_entity_ids", "closing_degree_entity_ids", "min_opening_degrees", "max_opening_degrees"]);
    expect([...perDeviceKeysOf("type", VALVE)]).toEqual(["min_opening_degrees", "max_opening_degrees"]);
    expect([...perDeviceKeysOf("sync_device_internal_temp", CLIMATE)]).toEqual(["sync_entity_ids"]);
  });

  it("does not apply to the underlyings of a thermostat over a climate or a switch", () => {
    expect(perDeviceGroupOf("type", CLIMATE)).toBeUndefined();
    expect(perDeviceGroupOf("type", { thermostat_type: "thermostat_over_switch" })).toBeUndefined();
    expect(perDeviceGroupOf("main", CLIMATE)).toBeUndefined();
  });

  it("reads the underlyings in their order", () => {
    expect(underlyingsOf(CLIMATE)).toEqual(["climate.a", "climate.b"]);
    expect(underlyingsOf({})).toEqual([]);
  });
});

describe("the values that the cards miss", () => {
  const valves = perDeviceGroupOf("valve_regulation", CLIMATE);
  const sync = perDeviceGroupOf("sync_device_internal_temp", CLIMATE);

  it("counts one per card without its required entity", () => {
    expect(valves === undefined ? -1 : missingPerDevice(valves, { ...CLIMATE, opening_degree_entity_ids: ["number.a"] })).toBe(1);
    expect(valves === undefined ? -1 : missingPerDevice(valves, { ...CLIMATE })).toBe(2);
    expect(sync === undefined ? -1 : missingPerDevice(sync, { ...CLIMATE, underlying_entity_ids: ["climate.a", "climate.b", "climate.c"], sync_entity_ids: ["number.s"] })).toBe(2);
  });

  it("counts a closing entity only when some cards have one", () => {
    const opened = { ...CLIMATE, opening_degree_entity_ids: ["number.a", "number.b"] };
    expect(valves === undefined ? -1 : missingPerDevice(valves, opened)).toBe(0);
    expect(valves === undefined ? -1 : missingPerDevice(valves, { ...opened, closing_degree_entity_ids: ["number.c"] })).toBe(1);
    expect(valves === undefined ? -1 : missingPerDevice(valves, { ...opened, closing_degree_entity_ids: ["number.c", "number.d"] })).toBe(0);
  });

  it("tells when the entities that every card or none must have are set on some cards only", () => {
    expect(isPartlySet(["number.c"], 2)).toBe(true);
    expect(isPartlySet([], 2)).toBe(false);
    expect(isPartlySet(["number.c", "number.d"], 2)).toBe(false);
  });
});
