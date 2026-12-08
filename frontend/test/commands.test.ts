/** The commands of the underlyings of a thermostat on switch and the services of the central boiler, as they are stored. */
import { describe, expect, it } from "vitest";

import {
  NO_BOILER_SERVICE,
  NO_COMMAND,
  cleanAttribute,
  cleanBoilerValue,
  cleanValue,
  commandsByUnderlying,
  formatCommand,
  joinBoilerService,
  joinCommand,
  missesValue,
  needsCommands,
  parseCommand,
  predefinedAttribute,
  splitBoilerService,
  splitCommand,
  storedCommands,
  usedPredefinedAttribute,
  valueHasSpace,
} from "../src/native/commands.ts";
import type { BoilerServiceParts } from "../src/native/commands.ts";

describe("the predefined attribute of a common action", () => {
  it("is set by the dashboard for the common actions of their domain", () => {
    expect(predefinedAttribute("climate", "set_hvac_mode")).toMatchObject({ attribute: "hvac_mode", kind: "state", isState: true });
    expect(predefinedAttribute("climate", "set_preset_mode")).toMatchObject({ attribute: "preset_mode", kind: "state", stateAttribute: "preset_mode", isState: false });
    expect(predefinedAttribute("climate", "set_temperature")).toMatchObject({ attribute: "temperature", kind: "temperature", isState: false });
    expect(predefinedAttribute("select", "select_option")).toMatchObject({ attribute: "option", kind: "state", isState: true });
    expect(predefinedAttribute("input_select", "select_option")).toMatchObject({ attribute: "option", kind: "state", isState: true });
  });

  it("does not exist for another action, nor for a common action of another domain", () => {
    expect(predefinedAttribute("switch", "turn_on")).toBeUndefined();
    expect(predefinedAttribute("climate", "set_fan_mode")).toBeUndefined();
    expect(predefinedAttribute("select", "set_hvac_mode")).toBeUndefined();
  });
});

describe("the parts of a command", () => {
  it("splits the action, the attribute and the value", () => {
    expect(splitCommand("select_option/option:comfort")).toEqual({ action: "select_option", attribute: "option", value: "comfort" });
    expect(splitCommand("set_fan_mode/fan_mode")).toEqual({ action: "set_fan_mode", attribute: "fan_mode", value: "" });
    expect(splitCommand("turn_on")).toEqual({ action: "turn_on", attribute: "", value: "" });
    expect(splitCommand("")).toEqual(NO_COMMAND);
  });

  it("keeps a value with a space, picked in a list of the device, and refuses a text that cannot be read", () => {
    expect(splitCommand("select_option/option:Comfort plus")).toEqual({ action: "select_option", attribute: "option", value: "Comfort plus" });
    expect(splitCommand("turn on now")).toBeUndefined();
    expect(splitCommand("select_option/opt ion:eco")).toBeUndefined();
  });

  it("joins them back to the same text", () => {
    for (const text of ["select_option/option:comfort", "set_fan_mode/fan_mode", "turn_on", "", "set_temperature/temperature:19.5"]) {
      expect(joinCommand(splitCommand(text) ?? NO_COMMAND)).toBe(text);
    }
  });

  it("writes no command without an action, and no value without an attribute", () => {
    expect(joinCommand({ action: "", attribute: "option", value: "eco" })).toBe("");
    expect(joinCommand({ action: "set_fan_mode", attribute: "", value: "low" })).toBe("set_fan_mode");
  });

  it("drops what the user types that would make the command unreadable", () => {
    expect(cleanAttribute(" fan mode:/x")).toBe("fanmodex");
    expect(cleanValue(" lo w ")).toBe("low");
    const typed = joinCommand({ action: "set_fan_mode", attribute: cleanAttribute("fan:mode/ "), value: cleanValue("lo w") });
    expect(typed).toBe("set_fan_mode/fanmode:low");
    expect(parseCommand(typed)).toBeDefined();
  });

  it("uses the predefined attribute only when the command has it or has none yet", () => {
    expect(usedPredefinedAttribute("climate", { action: "set_hvac_mode", attribute: "hvac_mode", value: "heat" })?.attribute).toBe("hvac_mode");
    expect(usedPredefinedAttribute("climate", { action: "set_hvac_mode", attribute: "", value: "" })?.attribute).toBe("hvac_mode");
    expect(usedPredefinedAttribute("climate", { action: "set_hvac_mode", attribute: "mode", value: "heat" })).toBeUndefined();
    expect(usedPredefinedAttribute("climate", { action: "set_fan_mode", attribute: "fan_mode", value: "low" })).toBeUndefined();
  });

  it("tells a value with a space, which Versatile Thermostat refuses", () => {
    expect(valueHasSpace({ action: "select_option", attribute: "option", value: "Comfort plus" })).toBe(true);
    expect(valueHasSpace({ action: "select_option", attribute: "option", value: "comfort" })).toBe(false);
  });
});

describe("a command of an underlying", () => {
  it("reads the service, and the attribute with its value", () => {
    expect(parseCommand("select_option/option:comfort")).toEqual({ service: "select_option", attribute: "option:comfort" });
    expect(parseCommand("set_hvac_mode/hvac_mode:heat")).toEqual({ service: "set_hvac_mode", attribute: "hvac_mode:heat" });
    expect(parseCommand("turn_on")).toEqual({ service: "turn_on", attribute: "" });
    expect(parseCommand("press/x")).toEqual({ service: "press", attribute: "x" });
  });

  it("refuses a text that does not have the format, so that it is shown as it is", () => {
    expect(parseCommand("turn on")).toBeUndefined();
    expect(parseCommand("select_option/option: eco")).toBeUndefined();
    expect(parseCommand("")).toBeUndefined();
  });

  it("writes the command back, and nothing without a service", () => {
    expect(formatCommand({ service: "select_option", attribute: "option:comfort" })).toBe("select_option/option:comfort");
    expect(formatCommand({ service: "turn_off", attribute: " " })).toBe("turn_off");
    expect(formatCommand({ service: "", attribute: "option:eco" })).toBe("");
  });
});

describe("the commands of the underlyings", () => {
  it("keeps each command in front of its underlying", () => {
    expect(commandsByUnderlying(["turn_on"], 3)).toEqual(["turn_on", "", ""]);
    expect(commandsByUnderlying(undefined, 2)).toEqual(["", ""]);
    // A command beyond the underlyings is not lost.
    expect(commandsByUnderlying(["a", "b"], 1)).toEqual(["a", "b"]);
  });

  it("stores no command as an empty list, and the commands of each underlying otherwise", () => {
    expect(storedCommands(["", " "])).toEqual([]);
    expect(storedCommands(["turn_on", ""])).toEqual(["turn_on", ""]);
  });

  it("asks for commands for an underlying that is not a switch", () => {
    expect([needsCommands("switch.heater"), needsCommands("input_boolean.heater"), needsCommands("select.pilot"), needsCommands("climate.ac")]).toEqual([false, false, true, true]);
  });
});

describe("a service of the central boiler", () => {
  it("reads the entity, the domain of the action, the action, the attribute and the value", () => {
    expect(splitBoilerService("input_boolean.boiler/input_boolean.turn_on")).toEqual({ entity: "input_boolean.boiler", domain: "input_boolean", action: "turn_on", attribute: "", value: "" });
    expect(splitBoilerService("climate.boiler/climate.set_temperature/temperature:21")).toEqual({ entity: "climate.boiler", domain: "climate", action: "set_temperature", attribute: "temperature", value: "21" });
    expect(splitBoilerService("")).toBe(NO_BOILER_SERVICE);
  });

  it("writes back the text that it read, the domain of the action included", () => {
    for (const text of ["input_boolean.boiler/input_boolean.turn_on", "climate.boiler/climate.set_temperature/temperature:21", "switch.boiler/homeassistant.turn_on", "select.boiler/select.select_option/option:Comfort plus"]) {
      expect(joinBoilerService(splitBoilerService(text) as BoilerServiceParts)).toBe(text);
    }
  });

  it("writes no service without an entity or an action", () => {
    expect(joinBoilerService({ ...NO_BOILER_SERVICE, entity: "switch.boiler", domain: "switch" })).toBe("");
    expect(joinBoilerService({ ...NO_BOILER_SERVICE, domain: "switch", action: "turn_on" })).toBe("");
  });

  it("cannot read a service without the domain of its action, without an entity, or with a template", () => {
    expect(splitBoilerService("switch.boiler/turn_on")).toBeUndefined();
    expect(splitBoilerService("turn_on")).toBeUndefined();
    expect(splitBoilerService('climate.boiler/climate.set_temperature/temperature:{{ states("sensor.t") | float(20) + 1 }}')).toBeUndefined();
    expect(splitBoilerService("climate.boiler/climate.set_temperature/temperature:21/22")).toBeUndefined();
  });

  it("detects an attribute without a value, which Versatile Thermostat refuses", () => {
    expect(missesValue(splitBoilerService("climate.boiler/climate.set_temperature/temperature") as BoilerServiceParts)).toBe(true);
    expect(missesValue(splitBoilerService("climate.boiler/climate.set_temperature/temperature:21") as BoilerServiceParts)).toBe(false);
    expect(missesValue(splitBoilerService("switch.boiler/switch.turn_on") as BoilerServiceParts)).toBe(false);
  });

  it("drops the characters that would make a value unreadable", () => {
    expect(cleanBoilerValue(" 2/1:x ")).toBe("21x");
  });
});
