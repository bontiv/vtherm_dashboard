// @vitest-environment happy-dom
import type { PlacedEntry } from "@vtherm/dashboard-sdk";
import type { FakeHost } from "@vtherm/dashboard-sdk/testing";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import description from "../../custom_components/vtherm_dashboard/vtherm-config-schemas.json" with { type: "json" };
import { nativeHost } from "./support/native-host.ts";
import { find, findAll } from "./support/dashboard-harness.ts";

let host: FakeHost;

beforeAll(async () => {
  ({ host } = await nativeHost());
  host.hass.setState("sensor.indoor", "19");
  host.hass.setState("sensor.outdoor", "8");
  host.hass.setState("switch.heater", "off");
  host.hass.setState("climate.ac", "off");
});

afterEach(() => {
  document.body.innerHTML = "";
});

const CENTRAL = { thermostat_type: "thermostat_central_config", external_temperature_sensor_entity_id: "sensor.outdoor", temp_min: 7, temp_max: 35, step_temperature: 0.1, tpi_coef_int: 0.6, tpi_coef_ext: 0.01, minimal_activation_delay: 10, minimal_deactivation_delay: 0, lock_code: "1234", lock_users: true, lock_automations: true, auto_relock_sec: 30 };

interface Rendered {
  element: HTMLElement;
  proposals: Record<string, unknown>[];
  root: ShadowRoot;
}

/** Render a native tab with values, as the dashboard does. */
async function render(
  contributionId: string,
  values: Record<string, unknown>,
  options: { central?: Record<string, unknown>; errors?: Record<string, string>; unit?: string; missing?: string[]; thermostatId?: string } = {},
): Promise<Rendered> {
  const hook = contributionId.includes(".general.") ? "general_config" : "thermostat_config";
  const entry = host.resolved(hook).find((candidate: PlacedEntry) => candidate.id === contributionId) as PlacedEntry;
  expect(entry, contributionId).toBeDefined();
  const proposals: Record<string, unknown>[] = [];
  const hass = { ...host.hass, config: { unit_system: { temperature: options.unit ?? "°C" } } };
  const props = {
    hass,
    thermostatId: options.thermostatId ?? "entry-1",
    values,
    centralValues: options.central ?? CENTRAL,
    errors: options.errors ?? {},
    ...(options.missing === undefined ? {} : { missing: options.missing }),
    proposeChanges: (changes: Record<string, unknown>) => proposals.push(changes),
  };
  const element = await host.render<"thermostat_config">(entry, props as never);
  await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return { element, proposals, root: element.shadowRoot as ShadowRoot };
}

/** The keys of the fields, in the order of the page; the switch "Customize" counts as the option of inheritance that it writes. */
const labels = (root: ShadowRoot) =>
  findAll(root, "label").flatMap((label) => {
    const key = (label.closest(".customize") as HTMLElement | null)?.dataset["key"] ?? label.getAttribute("for")?.replace("field-", "");
    return key === undefined ? [] : [key];
  });
const customize = (root: ShadowRoot, key: string) => find<HTMLInputElement>(root, `#customize-${key}`);
const chipValues = (root: ShadowRoot) => findAll(root, ".chip-value").map((value) => value.textContent?.trim());
const input = (root: ShadowRoot, key: string) => find<HTMLInputElement>(root, `#field-${key}`);
const change = (control: HTMLInputElement | HTMLSelectElement | null, value: string | boolean) => {
  if (control === null) {
    throw new Error("no control");
  }
  if (typeof value === "boolean") {
    (control as HTMLInputElement).checked = value;
  } else {
    control.value = value;
  }
  control.dispatchEvent(new Event("change"));
};
const SWITCH = { thermostat_type: "thermostat_over_switch", name: "Salon", proportional_function: "tpi" };
const VALVES = { thermostat_type: "thermostat_over_climate", auto_regulation_mode: "auto_regulation_valve" };

describe("the tab main", () => {
  it("shows the fields of a thermostat with their defaults", async () => {
    const { root } = await render("core.tab.main", { thermostat_type: "thermostat_over_switch" });
    expect(labels(root)).toEqual(["name", "temperature_sensor_entity_id", "cycle_min", "device_power", "power_unit", "use_central_mode", "used_by_controls_central_boiler", "use_main_central_config", "last_seen_temperature_sensor_entity_id"]);
    expect(input(root, "cycle_min")?.value).toBe("5");
    expect(input(root, "device_power")?.value).toBe("1");
    expect(customize(root, "use_main_central_config")?.checked).toBe(false);
    expect(input(root, "use_central_mode")?.checked).toBe(true);
    expect(input(root, "used_by_controls_central_boiler")?.checked).toBe(false);
  });

  it("shows the values of the central configuration read-only while the thermostat uses them", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: true });
    expect(input(root, "external_temperature_sensor_entity_id")).toBeNull();
    expect(root.textContent).toContain("sensor.outdoor");
    expect(chipValues(root)).toEqual(["sensor.outdoor", "7", "35", "0.1"]);
  });

  it("shows its own outdoor sensor and temperatures when the thermostat does not use the central configuration", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: false });
    expect(labels(root)).toEqual(expect.arrayContaining(["external_temperature_sensor_entity_id", "temp_min", "temp_max", "step_temperature"]));
    expect([input(root, "temp_min")?.value, input(root, "temp_max")?.value, input(root, "step_temperature")?.value]).toEqual(["7", "35", "0.1"]);
  });

  it("uses the temperatures of Fahrenheit when Home Assistant is in °F", async () => {
    const { root } = await render("core.general.main", { thermostat_type: "thermostat_central_config" }, { unit: "°F" });
    expect([input(root, "temp_min")?.value, input(root, "temp_max")?.value, input(root, "step_temperature")?.value]).toEqual(["45", "95", "1"]);
  });

  it("shows the outdoor sensor and the temperatures in the general configuration", async () => {
    const { root } = await render("core.general.main", { thermostat_type: "thermostat_central_config" });
    expect(labels(root)).toEqual(["external_temperature_sensor_entity_id", "temp_min", "temp_max", "step_temperature"]);
  });

  it("disables the inheritance and forces it off, the switch Customize on, when there is no central configuration, with an explanation", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: true }, { central: {} });
    expect(customize(root, "use_main_central_config")?.disabled).toBe(true);
    expect(customize(root, "use_main_central_config")?.checked).toBe(true);
    expect(root.textContent).toContain("There is no central configuration");
    expect(labels(root)).toContain("external_temperature_sensor_entity_id");
  });

  it("disables and shows off the central mode and the central boiler when there is no central configuration", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: false, used_by_controls_central_boiler: true }, { central: {} });
    for (const key of ["use_central_mode", "used_by_controls_central_boiler"]) {
      expect(input(root, key)?.disabled, key).toBe(true);
      expect(input(root, key)?.checked, key).toBe(false);
    }
    expect(findAll(root, ".note").filter((note) => note.textContent?.includes("There is no central configuration"))).toHaveLength(3);
  });

  it("lets the central mode and the central boiler be changed when there is a central configuration", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_central_mode: false });
    for (const key of ["use_central_mode", "used_by_controls_central_boiler"]) {
      expect(input(root, key)?.disabled, key).toBe(false);
    }
    expect(input(root, "use_central_mode")?.checked).toBe(false);
  });

  it("proposes a change to the draft, never to Home Assistant", async () => {
    const { root, proposals } = await render("core.tab.main", SWITCH);
    change(input(root, "cycle_min"), "8");
    change(input(root, "name"), "Bureau");
    change(input(root, "use_central_mode"), false);
    expect(proposals).toEqual([{ cycle_min: 8 }, { name: "Bureau" }, { use_central_mode: false }]);
    expect(host.hass.serviceCalls).toEqual([]);
  });

  it("shows an error of the server on its field, translated", async () => {
    const { root } = await render("core.tab.main", SWITCH, { errors: { temperature_sensor_entity_id: "unknown_entity" } });
    expect(input(root, "temperature_sensor_entity_id")?.getAttribute("aria-invalid")).toBe("true");
    expect(find(root, "#error-temperature_sensor_entity_id")?.textContent).toBe("Unknown entity id");
  });

  it("offers the entities of the right domains for a sensor", async () => {
    const { root } = await render("core.tab.main", SWITCH);
    const choices = findAll(root, "#field-temperature_sensor_entity_id-choices option").map((option) => option.getAttribute("value"));
    expect(choices).toEqual(["sensor.indoor", "sensor.outdoor"]);
  });

  it("gives every field its band and its body, and no band height: every plain control has its label above", async () => {
    const { root } = await render("core.tab.main", SWITCH);
    const tiles = findAll<HTMLElement>(root, ".field[data-key]");
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.every((tile) => tile.querySelector(":scope > .label-band") !== null && tile.querySelector(":scope > .field-body") !== null)).toBe(true);
    expect(findAll(root, ".field.label-above")).toEqual([]);
  });
});

describe("the required fields that a creation misses", () => {
  it("marks the control as invalid, colors its label and says that it is required", async () => {
    const { root } = await render("core.tab.main", { thermostat_type: "thermostat_over_switch" }, { missing: ["name"] });
    expect(input(root, "name")?.getAttribute("aria-invalid")).toBe("true");
    expect(input(root, "name")?.getAttribute("aria-describedby")).toContain("required-name");
    expect(find(root, 'label[for="field-name"]')?.classList.contains("missing")).toBe(true);
    expect(find(root, "#required-name")?.textContent).toBe("Required");
    expect(input(root, "cycle_min")?.getAttribute("aria-invalid")).toBe("false");
  });
});

describe("the tab type", () => {
  it("shows the fields of a thermostat over a switch, TPI by default, and the custom commands", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch" });
    expect(labels(root)).toEqual(["underlying_entity_ids", "proportional_function", "ac_mode", "inverse_switch_command", "heater_keep_alive", "vswitch_on_command", "vswitch_off_command"]);
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("tpi");
  });

  it("gives each underlying its own command, in front of it, rather than one text with a command per line", async () => {
    const { root, proposals } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch", underlying_entity_ids: ["switch.heater", "climate.ac"], vswitch_on_command: ["turn_on", "set_hvac_mode/hvac_mode:heat"] });
    const commands = find(root, '.commands[data-key="vswitch_on_command"]') as HTMLElement;
    const inputs = findAll<HTMLInputElement>(commands, "input");
    expect(find(root, "textarea#field-vswitch_on_command")).toBeNull();
    expect(inputs.map((item) => item.value)).toEqual(["turn_on", "set_hvac_mode/hvac_mode:heat"]);
    expect(findAll(commands, ".requirement").map((item) => item.textContent)).toEqual(["Optional: the default command of the switch is used", "Required: this entity is not a switch"]);
    change(inputs[1] as HTMLInputElement, "set_hvac_mode/hvac_mode:cool");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["turn_on", "set_hvac_mode/hvac_mode:cool"] });
  });

  it("stores no command at all as an empty list, so that the underlyings use their default commands", async () => {
    const { root, proposals } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch", underlying_entity_ids: ["switch.heater", "switch.other"], vswitch_off_command: ["", "turn_off"] });
    const inputs = findAll<HTMLInputElement>(find(root, '.commands[data-key="vswitch_off_command"]') as HTMLElement, "input");
    change(inputs[1] as HTMLInputElement, "");
    expect(proposals.at(-1)).toEqual({ vswitch_off_command: [] });
  });

  it("keeps an algorithm that a thermostat plugin added", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch", proportional_function: "smartpi" });
    expect(findAll(root, "#field-proportional_function option").map((option) => option.getAttribute("value"))).toEqual(["tpi", "smartpi"]);
  });

  it("shows the fields of a thermostat over a climate with the defaults of Versatile Thermostat", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_climate" });
    expect(find<HTMLSelectElement>(root, "#field-auto_regulation_mode")?.value).toBe("auto_regulation_none");
    expect([input(root, "auto_regulation_dtemp")?.value, input(root, "auto_regulation_periode_min")?.value]).toEqual(["0.5", "5"]);
    expect(find<HTMLSelectElement>(root, "#field-auto_fan_mode")?.value).toBe("auto_fan_high");
    expect(findAll(root, "#field-auto_regulation_mode option").map((option) => option.textContent?.trim())).toContain("Direct control of valve");
  });

  it("shows the fields of a thermostat over a valve, with the limits of the opening threshold", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_valve", underlying_entity_ids: ["number.v1"] });
    expect(labels(root)).toEqual(expect.arrayContaining(["opening_threshold_degree", "max_closing_degree", "card-min_opening_degrees-0", "card-max_opening_degrees-0"]));
    expect(labels(root)).not.toContain("min_opening_degrees");
    expect([input(root, "opening_threshold_degree")?.min, input(root, "opening_threshold_degree")?.max]).toEqual(["0", "100"]);
  });

  it("shows the error of the custom commands of the form", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch" }, { errors: { base: "vswitch_configuration_incorrect" } });
    expect(find(root, ".base-error")?.textContent).toContain("The command customization configuration is incorrect");
  });
});

describe("the required fields that a creation misses", () => {
  it("marks the control as invalid, colors its label and says that it is required", async () => {
    const { root } = await render("core.tab.main", { thermostat_type: "thermostat_over_switch" }, { missing: ["name"] });
    expect(input(root, "name")?.getAttribute("aria-invalid")).toBe("true");
    expect(input(root, "name")?.getAttribute("aria-describedby")).toContain("required-name");
    expect(find(root, 'label[for="field-name"]')?.classList.contains("missing")).toBe(true);
    expect(find(root, "#required-name")?.textContent).toBe("Required");
    expect(input(root, "cycle_min")?.getAttribute("aria-invalid")).toBe("false");
  });
});

describe("the tab type", () => {
  it("does not offer the choice of the type, which is made before the page of configuration", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_switch" });
    expect(findAll(root, 'input[type="radio"]')).toEqual([]);
  });
});
describe("the tab TPI and Auto TPI", () => {
  it("shows the inheritance and the central coefficients read-only", async () => {
    const { root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: true });
    expect(labels(root)).toEqual(["use_tpi_central_config"]);
    expect(chipValues(root).slice(0, 2)).toEqual(["0.6", "0.01"]);
  });

  it("shows the coefficients with their defaults and limits without inheritance", async () => {
    const { root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false });
    expect([input(root, "tpi_coef_int")?.value, input(root, "tpi_coef_int")?.min, input(root, "tpi_coef_int")?.max]).toEqual(["0.6", "0", "10"]);
    expect([input(root, "tpi_coef_ext")?.value, input(root, "minimal_activation_delay")?.value, input(root, "minimal_deactivation_delay")?.value]).toEqual(["0.01", "10", "0"]);
    expect([input(root, "tpi_threshold_low")?.value, input(root, "tpi_threshold_high")?.value]).toEqual(["0", "0"]);
  });

  it("shows the configuration of Auto TPI when it is on", async () => {
    const { root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false, auto_tpi_mode: true });
    expect(labels(root)).toEqual(expect.arrayContaining(["heater_heating_time", "auto_tpi_continuous_kext"]));
    expect(input(root, "heater_heating_time")?.value).toBe("5");
    expect((input(root, "auto_tpi_continuous_kext") as HTMLInputElement | null)?.checked).toBe(false);
  });

  it("proposes the heating time when it changes", async () => {
    const { root, proposals } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false, auto_tpi_mode: true });
    change(input(root, "heater_heating_time") as HTMLInputElement, "10");
    expect(proposals.at(-1)).toEqual({ heater_heating_time: 10 });
  });
});

describe("the tab presets", () => {
  function withPresets(own: { preset: string; value: number }[]) {
    host.hass.setWebSocketHandler((message) => {
      if (message["type"] === "vtherm_dashboard/get_thermostats") {
        return { thermostats: [], has_central_config: true, central_config_id: "central", supported_config_version: [2, 5] };
      }
      const list = message["entry_id"] === "central" ? [{ preset: "eco_temp", value: 18 }] : own;
      return { presets: list.map((preset) => ({ ...preset, entity_id: `number.${preset.preset}`, min: 7, max: 35, step: 0.1, unit: "°C" })) };
    });
  }

  it("shows the temperatures of the thermostat and proposes a change of one of them", async () => {
    withPresets([{ preset: "eco_temp", value: 17 }, { preset: "comfort_temp", value: 19 }]);
    const { element, proposals } = await render("core_presets.tab.main", { ...SWITCH, use_presets_central_config: false });
    await vi.waitFor(() => expect(findAll(element.shadowRoot as ShadowRoot, "#preset-eco_temp")).toHaveLength(1));
    const root = element.shadowRoot as ShadowRoot;
    expect(find<HTMLInputElement>(root, "#preset-eco_temp")?.value).toBe("17");
    expect(root.textContent).toContain("Eco");
    change(find<HTMLInputElement>(root, "#preset-eco_temp"), "17.5");
    expect(proposals).toEqual([{ "preset:eco_temp": 17.5 }]);
  });

  it("shows the central temperatures read-only when the thermostat uses the central presets", async () => {
    withPresets([]);
    const { element } = await render("core_presets.tab.main", { ...SWITCH, use_presets_central_config: true });
    await vi.waitFor(() => expect(findAll(element.shadowRoot as ShadowRoot, "td:not(.empty)")).toHaveLength(1));
    expect(findAll(element.shadowRoot as ShadowRoot, "table input")).toEqual([]);
    expect(find(element.shadowRoot as ShadowRoot, "td:not(.empty)")?.textContent).toContain("18");
  });

  it("asks to save first when the thermostat has just stopped using the central presets", async () => {
    withPresets([]);
    const { element } = await render("core_presets.tab.main", { ...SWITCH, use_presets_central_config: false });
    await vi.waitFor(() => expect(element.shadowRoot?.textContent).toContain("Save first"));
  });

  it("changes the central temperatures in the general configuration", async () => {
    withPresets([]);
    const { element } = await render("core_presets.general.main", { thermostat_type: "thermostat_central_config" });
    await vi.waitFor(() => expect(findAll(element.shadowRoot as ShadowRoot, "#preset-eco_temp")).toHaveLength(1));
  });
});

describe("the tabs of the features", () => {
  it("shows the automatic detection of a window with the method drop of temperature, and hides it with a sensor", async () => {
    const drop = { ...SWITCH, use_window_feature: true, use_window_central_config: false, window_auto_open_threshold: 3 };
    const without = await render("core_window.tab.main", drop);
    expect(labels(without.root)).toEqual(expect.arrayContaining(["window_auto_open_threshold", "window_auto_close_threshold", "window_auto_max_duration"]));
    expect(labels(without.root)).not.toContain("window_sensor_entity_id");
    expect([input(without.root, "window_delay")?.value, input(without.root, "window_off_delay")?.value, input(without.root, "window_auto_open_threshold")?.value, input(without.root, "window_auto_close_threshold")?.value, input(without.root, "window_auto_max_duration")?.value]).toEqual(["30", "30", "3", "0", "30"]);
    const withSensor = await render("core_window.tab.main", { ...SWITCH, use_window_feature: true, use_window_central_config: false, window_sensor_entity_id: "binary_sensor.window" });
    expect(labels(withSensor.root)).not.toContain("window_auto_open_threshold");
    expect(labels(withSensor.root)).toContain("window_action");
  });

  it("offers the method of detection of a window as radio buttons in a group named by its question, without the components of Home Assistant", async () => {
    const { root, proposals } = await render("core_window.tab.main", { ...SWITCH, use_window_feature: true, use_window_central_config: false, window_sensor_entity_id: "sensor.indoor" });
    expect(find(root, "fieldset.method legend")?.textContent).toBe("How to detect an open window?");
    const radios = findAll<HTMLInputElement>(root, 'fieldset.method input[type="radio"]');
    expect(radios.map((radio) => [radio.value, radio.checked])).toEqual([
      ["sensor", true],
      ["drop", false],
    ]);
    change(radios[1] as HTMLInputElement, true);
    expect(proposals).toEqual([{ window_sensor_entity_id: null, window_auto_open_threshold: 3, window_auto_close_threshold: 0, window_auto_max_duration: 30 }]);
  });

  it("puts the advanced settings in a disclosure, open when one of them is refused", async () => {
    const closed = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false });
    expect(find(closed.root, "details.advanced summary")?.textContent).toBe("Advanced settings (4)");
    expect(find<HTMLDetailsElement>(closed.root, "details.advanced")?.open).toBe(false);
    const refused = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false }, { errors: { tpi_threshold_low: "out_of_range" } });
    expect(find<HTMLDetailsElement>(refused.root, "details.advanced")?.open).toBe(true);
  });

  it("shows the motion sensor and the presets of the motion", async () => {
    const { root } = await render("core_motion.tab.main", { ...SWITCH, use_motion_feature: true, use_motion_central_config: false });
    expect(labels(root)).toEqual(["motion_sensor_entity_id", "use_motion_central_config", "motion_delay", "motion_off_delay", "motion_preset", "no_motion_preset"]);
    expect([find<HTMLSelectElement>(root, "#field-motion_preset")?.value, find<HTMLSelectElement>(root, "#field-no_motion_preset")?.value]).toEqual(["comfort", "eco"]);
  });

  it("shows only the shedding temperature of a thermostat that does not use the central power configuration", async () => {
    const { root } = await render("core_power.tab.main", { ...SWITCH, use_power_feature: true, use_power_central_config: false });
    expect(labels(root)).toEqual(["use_power_central_config", "power_temp"]);
    expect(input(root, "power_temp")?.value).toBe("13");
  });

  it("shows the power sensors and the unit in the general configuration", async () => {
    const { root } = await render("core_power.general.main", { thermostat_type: "thermostat_central_config", use_power_feature: true });
    expect(labels(root)).toEqual(["power_sensor_entity_id", "max_power_sensor_entity_id", "power_unit", "power_temp"]);
  });

  it("shows the presence sensor", async () => {
    const { root } = await render("core_presence.tab.main", { ...SWITCH, use_presence_feature: true, use_presence_central_config: false });
    expect(labels(root)).toEqual(["use_presence_central_config", "presence_sensor_entity_id"]);
  });

  it("shows the central boiler with the limits of its delays, and the error of a service", async () => {
    const { root } = await render("core_central_boiler.general.main", { thermostat_type: "thermostat_central_config", use_central_boiler_feature: true }, { errors: { central_boiler_activation_service: "service_configuration_format" } });
    expect([input(root, "central_boiler_activation_delay_sec")?.min, input(root, "central_boiler_activation_delay_sec")?.max, input(root, "keep_alive_boiler_delay_sec")?.max]).toEqual(["0", "600", "3600"]);
    expect(find(root, "#error-central_boiler_activation_service")?.textContent).toBe("The format of the service configuration is wrong");
  });
});

describe("the other native tabs", () => {
  it("shows the level of auto start and stop, none by default", async () => {
    const { root } = await render("core_auto_start_stop.tab.main", { thermostat_type: "thermostat_over_climate", use_auto_start_stop_feature: true });
    expect(find<HTMLSelectElement>(root, "#field-auto_start_stop_level")?.value).toBe("auto_start_stop_none");
    expect(root.textContent).toContain("Auto start and stop level");
  });

  it("shows the valve regulation and the error on the number of entities under the cards", async () => {
    const { root } = await render("core_valve_regulation.tab.main", { ...VALVES, underlying_entity_ids: ["climate.ac"] }, { errors: { base: "valve_regulation_nb_entities_incorrect" } });
    expect(labels(root)).toEqual(expect.arrayContaining(["proportional_function", "auto_regulation_dtemp", "opening_threshold_degree", "max_closing_degree", "card-opening_degree_entity_ids-0", "card-closing_degree_entity_ids-0"]));
    expect(labels(root)).not.toContain("opening_degree_entity_ids");
    expect(find(root, ".base-error")).toBeNull();
    expect(find(root, ".per-device .field-error")?.textContent).toContain("The number of valve entities");
    expect(find(root, "#card-opening_degree_entity_ids-0")?.getAttribute("aria-invalid")).toBe("true");
  });

  it("shows the synchronization of the temperature, with calibration by default and one entity per device", async () => {
    const { root } = await render("core_sync_temp.tab.main", { thermostat_type: "thermostat_over_climate", sync_device_internal_temp: true, underlying_entity_ids: ["climate.ac", "climate.b"], sync_entity_ids: ["number.offset_ac"] });
    expect(input(root, "sync_with_calibration")?.checked).toBe(true);
    expect(find(root, "#field-sync_entity_ids")).toBeNull();
    expect(findAll(root, ".device-card").length).toBe(2);
    expect(find<HTMLInputElement>(root, "#card-sync_entity_ids-0")?.value).toBe("number.offset_ac");
    expect(find<HTMLInputElement>(root, "#card-sync_entity_ids-1")?.value).toBe("");
  });

  it("shows the humidity sensor once the feature is on, and offers the sensor that Versatile Thermostat detects", async () => {
    host.hass.setWebSocketHandler(() => ({ entity_id: "sensor.salon_humidity" }));
    const off = await render("core_humidity.tab.main", { ...SWITCH, temperature_sensor_entity_id: "sensor.indoor", use_humidity_feature: false });
    expect(labels(off.root)).toEqual(["use_humidity_feature"]);
    const on = await render("core_humidity.tab.main", { ...SWITCH, temperature_sensor_entity_id: "sensor.indoor", use_humidity_feature: true });
    await vi.waitFor(() => expect(on.root.textContent).toContain("sensor.salon_humidity"));
    // The button of the suggestion, not the button (i) of the help of the field.
    find<HTMLButtonElement>(on.root, ".note button")?.click();
    expect(on.proposals).toEqual([{ humidity_sensor_entity_id: "sensor.salon_humidity" }]);
  });

  it("shows the advanced parameters with the defaults of Versatile Thermostat without inheritance", async () => {
    const { root } = await render("core_advanced.tab.main", { ...SWITCH, use_advanced_central_config: false });
    expect([input(root, "safety_delay_min")?.value, input(root, "repair_incorrect_state")?.checked, input(root, "manual_override_duration_min")?.value]).toEqual(["60", false, "0"]);
  });

  it("shows the lock with its defaults and the error of a code that is not four digits", async () => {
    const { root } = await render("core_lock.tab.main", { ...SWITCH, use_lock_central_config: false }, { errors: { base: "lock_code_incorrect" } });
    expect([input(root, "lock_users")?.checked, input(root, "lock_automations")?.checked, input(root, "auto_relock_sec")?.value]).toEqual([true, true, "30"]);
    expect(find(root, ".base-error")?.textContent).toBe("The lock code must be made of four digits.");
  });

  it("shows the central values of the heating failure detection read-only when they are inherited", async () => {
    const { root } = await render("core_heating_failure.tab.main", { ...SWITCH, use_heating_failure_detection_feature: true, use_heating_failure_detection_central_config: true }, { central: { ...CENTRAL, heating_failure_threshold: 0.9 } });
    expect(labels(root)).toEqual(["use_heating_failure_detection_central_config"]);
    expect(chipValues(root)[0]).toBe("0.9");
  });

  it("shows the texts in French", async () => {
    const tpi = (await import("../src/native/plugins/core_tpi.ts")).translations;
    await tpi.setLanguage("fr");
    const { root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false });
    // The hint of the dashboard, in French, replaces the help of Versatile Thermostat under the field.
    expect(root.textContent).toContain("Puissance donnée pour chaque degré");
    await tpi.setLanguage("en");
  });
});

describe("the panel of estimation of a tab", () => {
  type Insight = HTMLElement & { values: Record<string, unknown>; centralValues: Record<string, unknown>; creating: boolean; thermostatId: string };
  const historyCalls = () => (host.hass.callWS as unknown as { mock?: { calls: unknown[][] } }).mock?.calls.filter(([message]) => (message as Record<string, unknown>)["type"] === "history/history_during_period") ?? [];

  it("is closed under the fields of TPI, and has no content, so that it reads no history, until it is opened", async () => {
    const { element, root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: false });
    const details = find<HTMLDetailsElement>(root, "details.insights") as HTMLDetailsElement;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent?.trim()).toBe("What VT would do with these settings");
    expect(find(root, "vtherm-insight-tpi")).toBeNull();
    expect(historyCalls()).toEqual([]);
    details.open = true;
    details.dispatchEvent(new Event("toggle"));
    await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const panel = find<Insight>(root, "vtherm-insight-tpi") as Insight;
    expect(panel.values).toMatchObject({ use_tpi_central_config: false });
    expect([panel.thermostatId, panel.creating]).toEqual(["entry-1", false]);
  });

  it("gives the panel the values of the draft and the central ones, again when a field changes", async () => {
    const { element, root } = await render("core_tpi.tab.main", { ...SWITCH, use_tpi_central_config: true });
    const details = find<HTMLDetailsElement>(root, "details.insights") as HTMLDetailsElement;
    details.open = true;
    details.dispatchEvent(new Event("toggle"));
    const tab = element as unknown as { updateComplete: Promise<unknown>; values: Record<string, unknown> };
    await tab.updateComplete;
    expect((find<Insight>(root, "vtherm-insight-tpi") as Insight).centralValues).toMatchObject({ tpi_coef_int: 0.6 });
    tab.values = { ...SWITCH, use_tpi_central_config: false, tpi_coef_int: 0.8 };
    await tab.updateComplete;
    expect((find<Insight>(root, "vtherm-insight-tpi") as Insight).values).toMatchObject({ tpi_coef_int: 0.8 });
  });

  it("is in the tabs of the window and of the advanced settings of a thermostat, and not in the general configuration", async () => {
    expect(find((await render("core_window.tab.main", { ...SWITCH, use_window_feature: true, use_window_central_config: false })).root, "details.insights")).not.toBeNull();
    expect(find((await render("core_advanced.tab.main", { ...SWITCH, use_advanced_central_config: false })).root, "details.insights")).not.toBeNull();
    expect(find((await render("core_motion.tab.main", { ...SWITCH, use_motion_feature: true, use_motion_central_config: false })).root, "details.insights")).toBeNull();
    expect(find((await render("core_tpi.general.main", { thermostat_type: "thermostat_central_config" })).root, "details.insights")).toBeNull();
  });
});

describe("the deprecated features of the core", () => {
  const CLIMATE = { thermostat_type: "thermostat_over_climate", name: "Salon" };

  it("names the add-on that replaces each deprecated feature, and no other tab is deprecated", async () => {
    const { TAB_DEFINITIONS } = await import("../src/native/tab-definitions.ts");
    const addons = (values: Record<string, unknown>, kind: "thermostat" | "central") =>
      Object.fromEntries(TAB_DEFINITIONS.flatMap((definition) => {
        const deprecation = definition.deprecation?.(values, kind);
        return deprecation === undefined ? [] : [[definition.tab, deprecation.addon]];
      }));
    expect(addons(CLIMATE, "thermostat")).toEqual({
      type: "jmcollin78/vtherm_climate_replication",
      auto_start_stop: "jmcollin78/vtherm_auto_start_stop",
      heating_failure_detection: "jmcollin78/vtherm_heating_failure_detection",
    });
    // Only a thermostat over a climate has the switch that follows the underlying temperature.
    expect(addons(SWITCH, "thermostat")["type"]).toBeUndefined();
    expect(addons({ thermostat_type: "thermostat_over_valve" }, "thermostat")["type"]).toBeUndefined();
    expect(addons(CENTRAL, "central")).toEqual({
      auto_start_stop: "jmcollin78/vtherm_auto_start_stop",
      heating_failure_detection: "jmcollin78/vtherm_heating_failure_detection",
    });
  });
});

describe("the notice of the switch that follows the underlying temperature", () => {
  const notice = (root: ShadowRoot) => find(root, ".deprecation");

  it("is at the top of the tab of the underlyings of a thermostat over a climate, with the link to the plugin of climate replication", async () => {
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_climate" });
    expect(notice(root)?.textContent).toContain('The switch "Follow underlying temp change" of Versatile Thermostat is deprecated and will be removed in 2027.');
    expect(find<HTMLAnchorElement>(root, "a.deprecation-link")?.getAttribute("href")).toBe("/vtherm/core_complements.top.complements/core_complements.page.catalog/jmcollin78%2Fvtherm_climate_replication");
    // Before the fields of the tab.
    const card = find(root, ".card") as HTMLElement;
    expect(card.querySelector(".deprecation, .field")?.classList.contains("deprecation")).toBe(true);
  });

  it("is not in the tab of the underlyings of a thermostat over a switch or over a valve", async () => {
    expect(notice((await render("core.tab.type", { thermostat_type: "thermostat_over_switch" })).root)).toBeNull();
    expect(notice((await render("core.tab.type", { thermostat_type: "thermostat_over_valve" })).root)).toBeNull();
  });

  it("is not drawn by the tabs of the deprecated features, whose notice is in the card of their switch", async () => {
    expect(notice((await render("core_auto_start_stop.tab.main", { thermostat_type: "thermostat_over_climate", use_auto_start_stop_feature: true })).root)).toBeNull();
    expect(notice((await render("core_heating_failure.tab.main", { ...SWITCH, use_heating_failure_detection_feature: true })).root)).toBeNull();
  });

  it("is in French for a French user", async () => {
    const core = (await import("../src/native/plugins/core.ts")).translations;
    await core.setLanguage("fr");
    const { root } = await render("core.tab.type", { thermostat_type: "thermostat_over_climate" });
    expect(notice(root)?.textContent).toContain("L'interrupteur « Follow underlying temp change » de Versatile Thermostat est déprécié");
    await core.setLanguage("en");
  });
});

describe("the settings per underlying device", () => {
  const TWO = { ...VALVES, underlying_entity_ids: ["climate.ac", "climate.b"] };
  const card = (root: ShadowRoot, key: string, index: number) => find<HTMLInputElement>(root, `#card-${key}-${index}`);

  it("draws one card per underlying, titled with the device, in the order of the underlyings", async () => {
    const { root } = await render("core_valve_regulation.tab.main", TWO);
    expect(findAll(root, ".device-card").map((element) => element.querySelector(".device-title")?.textContent?.trim())).toEqual(["climate.ac", "climate.b"]);
    expect(findAll(root, ".device-card .diagram-tile").length).toBe(2);
  });

  it("says that there is no device yet when the thermostat has no underlying", async () => {
    const { root } = await render("core_valve_regulation.tab.main", VALVES);
    expect(findAll(root, ".device-card").length).toBe(0);
    expect(find(root, ".no-underlying")).not.toBeNull();
  });

  it("writes the entity of a card at the position of its device, and keeps the others", async () => {
    const { root, proposals } = await render("core_valve_regulation.tab.main", { ...TWO, opening_degree_entity_ids: ["number.o1", "number.o2"] });
    change(card(root, "opening_degree_entity_ids", 1), "number.other");
    change(card(root, "opening_degree_entity_ids", 0), "");
    expect(proposals).toEqual([{ opening_degree_entity_ids: ["number.o1", "number.other"] }, { opening_degree_entity_ids: [null, "number.o2"] }]);
  });

  it("writes the openings as integers joined by commas, filling the positions before with their defaults", async () => {
    host.hass.setState("number.v2", "0", { max: 255 });
    const { root, proposals } = await render("core.tab.type", { thermostat_type: "thermostat_over_valve", underlying_entity_ids: ["number.v1", "number.v2"], min_opening_degrees: "5", max_opening_degrees: "" });
    expect(card(root, "min_opening_degrees", 0)?.value).toBe("5");
    expect(card(root, "max_opening_degrees", 1)?.max).toBe("255");
    change(card(root, "min_opening_degrees", 1), "12.4");
    change(card(root, "max_opening_degrees", 1), "200");
    change(card(root, "min_opening_degrees", 0), "");
    expect(proposals).toEqual([{ min_opening_degrees: "5,12" }, { max_opening_degrees: "100,200" }, { min_opening_degrees: "" }]);
  });

  it("shows an opening that it cannot read as it is stored, until it is changed", async () => {
    const { root, proposals } = await render("core_valve_regulation.tab.main", { ...TWO, min_opening_degrees: "5;10" });
    expect(card(root, "min_opening_degrees", 0)).toBeNull();
    expect(card(root, "max_opening_degrees", 0)).not.toBeNull();
    const raw = find<HTMLInputElement>(root, "#raw-min_opening_degrees");
    expect(raw?.value).toBe("5;10");
    change(raw, "5,10");
    expect(proposals).toEqual([{ min_opening_degrees: "5,10" }]);
  });

  it("shows a stored value beyond the devices in a card of its own, which can be cleared", async () => {
    const { root, proposals } = await render("core_valve_regulation.tab.main", { ...VALVES, underlying_entity_ids: ["climate.ac"], opening_degree_entity_ids: ["number.o1", "number.o2"], max_opening_degrees: "90,80" });
    const cards = findAll(root, ".device-card");
    expect(cards.length).toBe(2);
    expect(cards[1]?.classList.contains("extra")).toBe(true);
    find<HTMLButtonElement>(root, ".device-card.extra button.fallback")?.click();
    expect(proposals).toEqual([{ opening_degree_entity_ids: ["number.o1"], max_opening_degrees: "90" }]);
  });

  it("asks for a closing entity on every card when only some of them have one", async () => {
    const { root } = await render("core_valve_regulation.tab.main", { ...TWO, opening_degree_entity_ids: ["number.o1", "number.o2"], closing_degree_entity_ids: ["number.c1"] });
    expect(card(root, "closing_degree_entity_ids", 1)?.getAttribute("aria-invalid")).toBe("true");
    expect(card(root, "closing_degree_entity_ids", 0)?.getAttribute("aria-invalid")).toBe("false");
    expect(find(root, ".per-device .field-error")?.textContent).not.toBe("");
  });

  it("shows the regulation threshold of the type step among the shared settings of the valves", async () => {
    const { root, proposals } = await render("core_valve_regulation.tab.main", { ...TWO, proportional_function: "tpi", auto_regulation_dtemp: 10 });
    const keys = labels(root);
    expect(keys.indexOf("auto_regulation_dtemp")).toBe(keys.indexOf("proportional_function") + 1);
    change(input(root, "auto_regulation_dtemp"), "15");
    expect(proposals).toEqual([{ auto_regulation_dtemp: 15 }]);
  });
});

describe("the keys that the cards hold", () => {
  const GROUPED = ["opening_degree_entity_ids", "closing_degree_entity_ids", "min_opening_degrees", "max_opening_degrees", "sync_entity_ids"];
  const TYPES = ["thermostat_over_switch", "thermostat_over_valve", "thermostat_over_climate"];
  const MODES = ["auto_regulation_none", "auto_regulation_valve"];
  const TABS = ["core.tab.type", "core_valve_regulation.tab.main", "core_sync_temp.tab.main"];

  it("are never drawn as fields of their own, whatever the type, the regulation and the synchronization", async () => {
    for (const thermostat_type of TYPES) {
      for (const auto_regulation_mode of MODES) {
        for (const sync_device_internal_temp of [false, true]) {
          for (const tab of TABS) {
            const values = { thermostat_type, auto_regulation_mode, sync_device_internal_temp, underlying_entity_ids: ["climate.ac"] };
            const entry = host.resolved("thermostat_config").find((candidate: PlacedEntry) => candidate.id === tab);
            if (entry === undefined) {
              continue;
            }
            const { root } = await render(tab, values);
            const keys = labels(root);
            expect(GROUPED.filter((key) => keys.includes(key)), `${tab} ${thermostat_type} ${auto_regulation_mode} ${String(sync_device_internal_temp)}`).toEqual([]);
            document.body.innerHTML = "";
          }
        }
      }
    }
  });
});

describe("the errors of the settings per underlying device", () => {
  const TWO = { ...VALVES, underlying_entity_ids: ["climate.ac", "climate.b"], opening_degree_entity_ids: ["number.o1", "number.o2"] };

  it("shows a server error on an opening under the cards, named after its field", async () => {
    const { root } = await render("core_valve_regulation.tab.main", { ...TWO, max_opening_degrees: "90,95" }, { errors: { max_opening_degrees: "valve_regulation_nb_entities_incorrect" } });
    const alerts = findAll(root, ".per-device .field-error").map((alert) => alert.textContent ?? "");
    expect(alerts.some((text) => text.includes("The number of valve entities"))).toBe(true);
  });

  it("shows the wrong number of synchronization entities reported by the save under the cards, and marks the card without one", async () => {
    const values = { thermostat_type: "thermostat_over_climate", sync_device_internal_temp: true, underlying_entity_ids: ["climate.ac", "climate.b"], sync_entity_ids: ["number.s1"] };
    const { root } = await render("core_sync_temp.tab.main", values, { errors: { base: "sync_device_internal_temp_nb_entities_incorrect" } });
    expect(find(root, ".base-error")).toBeNull();
    expect(find(root, ".per-device .field-error")).not.toBeNull();
    expect(find(root, "#card-sync_entity_ids-1")?.getAttribute("aria-invalid")).toBe("true");
    expect(find(root, "#card-sync_entity_ids-0")?.getAttribute("aria-invalid")).toBe("false");
  });

  it("shows the error of the type step on the regulation threshold that the valve regulation borrows", async () => {
    const { root } = await render("core_valve_regulation.tab.main", { ...TWO, auto_regulation_dtemp: 150 }, { errors: { auto_regulation_dtemp: "valve_regulation_nb_entities_incorrect" } });
    expect(find(root, "#error-auto_regulation_dtemp")?.textContent).toContain("The number of valve entities");
  });
});

describe("the proportional algorithms of the thermostat plugins", () => {
  const COMMAND = "vtherm_dashboard/get_config_schemas";
  /** The shipped description, as the backend gives it once `smartpi` is registered. */
  const schemas = structuredClone(description) as unknown as Record<string, Record<string, unknown>[]>;
  for (const field of Object.values(schemas).flat()) {
    if (field["key"] === "proportional_function") {
      field["options"] = ["tpi", "smartpi"];
    }
  }
  const algorithms = (root: ShadowRoot) => findAll(root, "#field-proportional_function option").map((option) => option.getAttribute("value"));
  const serve = (answer: (message: Readonly<Record<string, unknown>>) => unknown = () => ({ schemas })) =>
    host.hass.setWebSocketHandler((message) => {
      if (message["type"] === COMMAND) {
        return answer(message);
      }
      throw new Error(`Unexpected command ${String(message["type"])}`);
    });
  /** Render a tab, then wait until the forms of the backend are drawn. */
  async function renderWithAlgorithms(contributionId: string, values: Record<string, unknown>, options: { thermostatId?: string } = {}): Promise<Rendered> {
    serve();
    const rendered = await render(contributionId, values, options);
    await vi.waitFor(() => expect(algorithms(rendered.root)).toEqual(["tpi", "smartpi"]));
    return rendered;
  }

  afterEach(async () => {
    host.hass.setWebSocketHandler(() => Promise.reject(new Error("No server")));
    // The forms of the plugins of the test host: the modules were loaded again after `vi.resetModules()`.
    (await import("../src/native/schemas.ts")).useEmbeddedForms();
  });

  it("offers them after tpi on a thermostat over a switch, and puts the one chosen in the draft", async () => {
    const { root, proposals } = await renderWithAlgorithms("core.tab.type", SWITCH);
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("tpi");
    change(find<HTMLSelectElement>(root, "#field-proportional_function"), "smartpi");
    expect(proposals.at(-1)).toEqual({ proportional_function: "smartpi" });
  });

  it("offers them on a thermostat over a valve and in the regulation by valve", async () => {
    await renderWithAlgorithms("core.tab.type", { thermostat_type: "thermostat_over_valve", underlying_entity_ids: ["number.v1"], proportional_function: "tpi" });
    await renderWithAlgorithms("core_valve_regulation.tab.main", { ...VALVES, underlying_entity_ids: ["climate.ac"], proportional_function: "tpi" });
  });

  it("offers them in a creation, with tpi chosen", async () => {
    const { root } = await renderWithAlgorithms("core.tab.type", { thermostat_type: "thermostat_over_switch" }, { thermostatId: "new" });
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("tpi");
  });

  it("shows the algorithm of the thermostat once", async () => {
    const { root } = await renderWithAlgorithms("core.tab.type", { ...SWITCH, proportional_function: "smartpi" });
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("smartpi");
  });

  it("shows the registered name of an algorithm that no catalog translates", async () => {
    const { root } = await renderWithAlgorithms("core.tab.type", SWITCH);
    expect(findAll(root, "#field-proportional_function option").map((option) => option.textContent?.trim())).toEqual(["TPI", "smartpi"]);
  });

  it("draws the tab again when the forms arrive, without changing the draft", async () => {
    let answer: (value: unknown) => void = () => undefined;
    serve(() => new Promise((resolve) => (answer = resolve)));
    const { root, proposals } = await render("core.tab.type", { ...SWITCH, ac_mode: true });
    expect(algorithms(root)).toEqual(["tpi"]);
    answer({ schemas });
    await vi.waitFor(() => expect(algorithms(root)).toEqual(["tpi", "smartpi"]));
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("tpi");
    expect(input(root, "ac_mode")?.checked).toBe(true);
    expect(proposals).toEqual([]);
  });

  it("keeps the algorithm of the thermostat without any error when the backend cannot give the forms", async () => {
    const asked = vi.fn(() => Promise.reject(Object.assign(new Error("Unknown command."), { code: "unknown_command" })));
    serve(asked);
    const { root } = await render("core.tab.type", { ...SWITCH, proportional_function: "smartpi" });
    await vi.waitFor(() => expect(asked).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));
    expect(algorithms(root)).toEqual(["tpi", "smartpi"]);
    expect(find<HTMLSelectElement>(root, "#field-proportional_function")?.value).toBe("smartpi");
    expect(findAll(root, ".field-error, .base-error").map((error) => error.textContent?.trim()).filter(Boolean)).toEqual([]);
    // The forms of an earlier test are not kept: a thermostat on tpi only offers tpi.
    expect(algorithms((await render("core.tab.type", SWITCH)).root)).toEqual(["tpi"]);
  });
});
