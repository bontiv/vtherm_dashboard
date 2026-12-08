// @vitest-environment happy-dom
/** The native tabs drawn with the components of Home Assistant, simulated by the harness of the SDK. */
import type { PlacedEntry } from "@vtherm/dashboard-sdk";
import { defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHost, MockHaElement } from "@vtherm/dashboard-sdk/testing";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { find, findAll } from "./support/dashboard-harness.ts";
import { nativeHost } from "./support/native-host.ts";

let host: FakeHost;

beforeAll(async () => {
  defineHaControlMocks();
  ({ host } = await nativeHost());
  host.hass.setState("sensor.indoor", "19", { friendly_name: "Indoor", device_class: "temperature" });
  host.hass.setState("sensor.outdoor", "8", { friendly_name: "Outdoor", device_class: "temperature" });
  host.hass.setState("switch.heater", "off");
  host.hass.setState("climate.ac", "off");
});

afterEach(() => {
  document.body.innerHTML = "";
});

const SWITCH = { thermostat_type: "thermostat_over_switch", name: "Salon", proportional_function: "tpi" };
const CENTRAL = { thermostat_type: "thermostat_central_config", external_temperature_sensor_entity_id: "sensor.outdoor", temp_min: 7, temp_max: 35, step_temperature: 0.1 };

interface Rendered {
  element: HTMLElement;
  proposals: Record<string, unknown>[];
  root: ShadowRoot;
}

/** Render a native tab with values, as the dashboard does. */
async function render(contributionId: string, values: Record<string, unknown>, options: { central?: Record<string, unknown>; errors?: Record<string, string>; missing?: string[]; services?: Record<string, Record<string, unknown>>; draft?: Record<string, unknown> } = {}): Promise<Rendered> {
  const hook = contributionId.includes(".general.") ? "general_config" : "thermostat_config";
  const entry = host.resolved(hook).find((candidate: PlacedEntry) => candidate.id === contributionId) as PlacedEntry;
  const proposals: Record<string, unknown>[] = [];
  const hass = { ...host.hass, config: { unit_system: { temperature: "°C" } }, ...(options.services === undefined ? {} : { services: options.services }) };
  const props = { hass, thermostatId: "entry-1", values, centralValues: options.central ?? CENTRAL, errors: options.errors ?? {}, ...(options.missing === undefined ? {} : { missing: options.missing }), ...(options.draft === undefined ? {} : { draft: options.draft }), proposeChanges: (changes: Record<string, unknown>) => proposals.push(changes) };
  const element = await host.render<"thermostat_config">(entry, props as never);
  await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return { element, proposals, root: element.shadowRoot as ShadowRoot };
}

/** The selector of a field. */
const selector = (root: ShadowRoot, key: string) => find<MockHaElement>(root, `.field[data-key="${key}"] ha-selector`) as MockHaElement;

describe("the required fields that a creation misses", () => {
  it("marks them as invalid and required, with a word as well as the color of the error of the theme, and no other field", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH }, { missing: ["name"] });
    const field = find(root, '.field[data-key="name"]') as HTMLElement;
    expect(field.classList.contains("missing")).toBe(true);
    expect(selector(root, "name").getAttribute("aria-invalid")).toBe("true");
    expect(selector(root, "name").getAttribute("aria-describedby")).toBe("required-name");
    expect(find(root, "#required-name")?.textContent).toBe("Required");
    expect(find(root, '.field[data-key="cycle_min"]')?.classList.contains("missing")).toBe(false);
    expect(find(root, "#required-cycle_min")).toBeNull();
  });

  it("draws every field as usual when nothing is missing", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH });
    expect(findAll(root, ".missing, .required-note")).toEqual([]);
  });
});

describe("the fields of the native tabs", () => {
  it("draws every field with ha-selector, not with a plain control", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, temperature_sensor_entity_id: "sensor.indoor", cycle_min: 5 });
    expect(findAll(root, "input, select, textarea")).toEqual([]);
    expect(findAll(root, "ha-selector").length).toBeGreaterThan(3);
  });

  it("draws a boolean with the switch of Home Assistant, with its label and its help", async () => {
    const { root, proposals } = await render("core.tab.main", { ...SWITCH, use_central_mode: false });
    const mode = selector(root, "use_central_mode");
    expect(mode.selector).toEqual({ boolean: {} });
    expect(mode.value).toBe(false);
    expect(mode.label).toContain("central");
    mode.change(true);
    expect(proposals).toEqual([{ use_central_mode: true }]);
  });

  it("disables and shows off every option that needs the central configuration when there is none, and turns the switch Customize on", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: false }, { central: {} });
    for (const key of ["use_central_mode", "used_by_controls_central_boiler"]) {
      expect(selector(root, key).disabled, key).toBe(true);
      expect(selector(root, key).value, key).toBe(false);
    }
    const customize = find<MockHaElement>(root, "ha-switch#customize-use_main_central_config") as MockHaElement;
    expect([customize.disabled, customize.checked]).toEqual([true, true]);
    expect(selector(root, "cycle_min").disabled).toBeFalsy();
  });

  it("draws a number with its limits, its step and its unit, and stores the delay as a number of that unit", async () => {
    const { root, proposals } = await render("core.tab.main", { ...SWITCH, cycle_min: 5 });
    expect(selector(root, "cycle_min").selector).toMatchObject({ number: { mode: "box", unit_of_measurement: "min" } });
    selector(root, "cycle_min").change(8);
    expect(proposals).toEqual([{ cycle_min: 8 }]);
  });

  it("draws a choice with the translated labels of its options", async () => {
    const { root } = await render("core.tab.type", { ...SWITCH });
    const options = (selector(root, "proportional_function").selector as { select: { options: { value: string; label: string }[] } }).select.options;
    expect(options.map((option) => option.value)).toContain("tpi");
    expect(options.every((option) => option.label !== "")).toBe(true);
  });

  it("filters the temperature sensor by domain and by class, and keeps a value that the filter would not offer", async () => {
    const { root, proposals } = await render("core.tab.main", { ...SWITCH, temperature_sensor_entity_id: "sensor.legacy_without_class" });
    const sensor = selector(root, "temperature_sensor_entity_id");
    expect(sensor.selector).toEqual({ entity: { filter: [{ domain: ["sensor"], device_class: ["temperature"] }, { domain: ["input_number", "number"] }] } });
    expect(sensor.value).toBe("sensor.legacy_without_class");
    sensor.change("");
    expect(proposals).toEqual([{ temperature_sensor_entity_id: null }]);
  });

  it("shows the error of the server on its field, with an alert of Home Assistant", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH }, { errors: { temperature_sensor_entity_id: "unknown_entity", base: "vswitch_configuration_incorrect" } });
    const alert = find(root, '.field[data-key="temperature_sensor_entity_id"] ha-alert') as HTMLElement;
    expect(alert.getAttribute("alert-type")).toBe("error");
    expect(alert.textContent).not.toBe("");
    expect(find(root, "ha-alert.base-error")?.getAttribute("alert-type")).toBe("error");
  });

  it("puts the tab in a card of Home Assistant, with its title", async () => {
    const { root } = await render("core.tab.main", { ...SWITCH });
    expect((find(root, "ha-card") as MockHaElement).header).not.toBe("");
    expect(find(root, "div.card")).toBeNull();
  });
});

describe("the save actions of a native tab", () => {
  const draft = { dirty: false, saving: false, messages: [], save: async () => "success" as const, discard: () => undefined };

  it("are at the foot of the card of the tab, after its content", async () => {
    const { element, root } = await render("core.tab.main", SWITCH);
    Object.assign(element, { draft });
    await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const card = find(root, "ha-card") as HTMLElement;
    expect([...card.children].map((child) => child.localName)).toEqual(["div", "vtherm-card-actions"]);
    expect(card.lastElementChild?.shadowRoot?.querySelector(".card-actions ha-progress-button.save")).not.toBeNull();
  });

  it("are not drawn without the state of the draft, as for a read-only configuration", async () => {
    const { root } = await render("core.tab.main", SWITCH);
    expect(find(root, "vtherm-card-actions")).toBeNull();
  });
});

describe("the underlyings", () => {
  it("are an ordered list of the entities that the type of the thermostat accepts", async () => {
    const climate = await render("core.tab.type", { thermostat_type: "thermostat_over_climate", underlying_entity_ids: ["climate.ac"] });
    expect(selector(climate.root, "underlying_entity_ids").selector).toEqual({ entity: { multiple: true, reorder: true, filter: [{ domain: ["climate"] }] } });
    const valve = await render("core.tab.type", { thermostat_type: "thermostat_over_valve" });
    expect(selector(valve.root, "underlying_entity_ids").selector).toEqual({ entity: { multiple: true, reorder: true, filter: [{ domain: ["number", "input_number"] }] } });
  });

  it("propose the list in the order of the picker, without a text with one entity per line", async () => {
    const { root, proposals } = await render("core.tab.type", { thermostat_type: "thermostat_over_climate", underlying_entity_ids: ["climate.ac"] });
    expect(find(root, "textarea")).toBeNull();
    selector(root, "underlying_entity_ids").change(["climate.b", "climate.ac"]);
    expect(proposals).toEqual([{ underlying_entity_ids: ["climate.b", "climate.ac"] }]);
  });
});

describe("the commands of a thermostat on switch", () => {
  const services = {
    switch: { turn_on: {}, turn_off: {}, toggle: {} },
    select: { select_option: {}, select_next: {} },
    climate: { set_hvac_mode: {}, set_preset_mode: {}, set_temperature: {}, set_fan_mode: {} },
  };
  const values = { ...SWITCH, underlying_entity_ids: ["switch.heater", "select.pilot"], vswitch_on_command: ["turn_on", "select_option/option:comfort"] };
  const rows = (root: ShadowRoot) => findAll<HTMLElement>(root, '.commands[data-key="vswitch_on_command"] .row');
  const controls = (row: HTMLElement | undefined) => findAll<MockHaElement>(row as HTMLElement, "ha-selector");
  const optionsOf = (control: MockHaElement | undefined) => (control?.selector as { select: { options: { value: string }[] } }).select.options.map((option) => option.value);
  /** Give the tab new properties, as the dashboard does once the draft changed, and wait for it to be drawn. */
  const update = async (element: HTMLElement, properties: Record<string, unknown>) => {
    Object.assign(element, properties);
    await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  };
  const climate = (command: string) => ({ ...SWITCH, underlying_entity_ids: ["climate.ac"], vswitch_on_command: [command] });

  beforeAll(() => {
    host.hass.setState("climate.ac", "off", { hvac_modes: ["heat", "off"], preset_modes: ["comfort", "eco"], min_temp: 5, max_temp: 30, target_temp_step: 0.5 });
    host.hass.setState("select.pilot", "comfort", { options: ["comfort", "eco", "frost"] });
  });

  it("offers the actions of the domain of each underlying only, and asks for the commands of an underlying that is not a switch", async () => {
    const { root } = await render("core.tab.type", values, { services });
    const [heater, pilot] = rows(root);
    expect(optionsOf(controls(heater)[0])).toEqual(["turn_on", "turn_off", "toggle"]);
    expect(controls(heater)[0]?.value).toBe("turn_on");
    expect(optionsOf(controls(pilot)[0])).toEqual(["select_option", "select_next"]);
    expect([heater?.textContent, pilot?.textContent].map((text) => (text?.includes("Required") ? "required" : "optional"))).toEqual(["optional", "required"]);
  });

  it("offers the options of a select as the value of select_option, and stores the one picked at the position of the underlying", async () => {
    const { root, proposals } = await render("core.tab.type", values, { services });
    const [action, value] = controls(rows(root)[1]);
    expect(value?.selector).toEqual({ state: { entity_id: "select.pilot" } });
    expect(value?.value).toBe("comfort");
    (value as MockHaElement).change("eco");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["turn_on", "select_option/option:eco"] });
    (action as MockHaElement).change("select_next");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["turn_on", "select_next"] });
  });

  it("offers the HVAC modes and the presets of a climate, and a temperature within its limits", async () => {
    const mode = await render("core.tab.type", climate("set_hvac_mode/hvac_mode:heat"), { services });
    expect(controls(rows(mode.root)[0])[1]?.selector).toEqual({ state: { entity_id: "climate.ac" } });
    expect(find(rows(mode.root)[0] as HTMLElement, "ha-alert")).toBeNull();
    const preset = await render("core.tab.type", climate("set_preset_mode/preset_mode:comfort"), { services });
    expect(controls(rows(preset.root)[0])[1]?.selector).toEqual({ state: { entity_id: "climate.ac", attribute: "preset_mode" } });
    const temperature = await render("core.tab.type", climate("set_temperature/temperature:19"), { services });
    const value = controls(rows(temperature.root)[0])[1] as MockHaElement;
    expect(value.selector).toMatchObject({ number: { min: 5, max: 30, step: 0.5 } });
    expect(value.value).toBe(19);
    value.change(20.5);
    expect(temperature.proposals.at(-1)).toEqual({ vswitch_on_command: ["set_temperature/temperature:20.5"] });
  });

  it("says when Versatile Thermostat cannot tell from the state of the device whether it is on", async () => {
    for (const command of ["set_temperature/temperature:19", "set_preset_mode/preset_mode:comfort"]) {
      const { root } = await render("core.tab.type", climate(command), { services });
      expect(find(rows(root)[0] as HTMLElement, 'ha-alert[alert-type="info"]')?.textContent).toContain("cannot tell from the state of the device");
    }
  });

  it("enters the attribute and the value of another action in two fields, without the characters that Versatile Thermostat refuses", async () => {
    const { root, proposals } = await render("core.tab.type", climate("set_fan_mode"), { services });
    const [, attribute, value] = controls(rows(root)[0]);
    expect(value?.disabled).toBe(true);
    (attribute as MockHaElement).change("fan:mode ");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["set_fan_mode/fanmode"] });
  });

  it("keeps the same controls while the user types an attribute and its value", async () => {
    const { element, root, proposals } = await render("core.tab.type", climate("set_fan_mode/fan_mode"), { services });
    const before = controls(rows(root)[0]);
    expect(before[2]?.disabled).toBe(false);
    (before[2] as MockHaElement).change("l");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["set_fan_mode/fan_mode:l"] });
    await update(element, { values: climate("set_fan_mode/fan_mode:l") });
    await update(element, { values: climate("set_fan_mode/fan_mode:lo w") });
    const after = controls(rows(root)[0]);
    expect(after).toHaveLength(3);
    after.forEach((control, index) => expect(control).toBe(before[index]));
  });

  it("keeps the free fields of a common action with another attribute, even when the user clears it", async () => {
    const { element, root } = await render("core.tab.type", climate("set_hvac_mode/mode:heat"), { services });
    const before = controls(rows(root)[0]);
    expect(before.map((control) => control.label)).toEqual(["Action", "Attribute", "Value"]);
    await update(element, { values: climate("set_hvac_mode") });
    controls(rows(root)[0]).forEach((control, index) => expect(control).toBe(before[index]));
  });

  it("keeps an action that the device does not offer, with a warning, and shows its attribute and value", async () => {
    const { root } = await render("core.tab.type", { ...values, vswitch_on_command: ["turn_on", "set_hvac_mode/hvac_mode:heat"] }, { services });
    const pilot = rows(root)[1] as HTMLElement;
    const [action, attribute, value] = controls(pilot);
    expect(action?.value).toBe("set_hvac_mode");
    expect(optionsOf(action)).toEqual(["select_option", "select_next", "set_hvac_mode"]);
    expect([attribute?.value, value?.value]).toEqual(["hvac_mode", "heat"]);
    expect(find(pilot, 'ha-alert[alert-type="warning"]')?.textContent).toContain("does not offer this action");
  });

  it("shows an error for a value with a space, which Versatile Thermostat refuses", async () => {
    const { root } = await render("core.tab.type", { ...values, vswitch_on_command: ["turn_on", "select_option/option:Comfort plus"] }, { services });
    expect(find(rows(root)[1] as HTMLElement, 'ha-alert[alert-type="error"]')?.textContent).toContain("does not accept a space");
  });

  it("shows a command that it cannot read as it is in a text field, which stays while the user types, until the draft settles", async () => {
    const { element, root, proposals } = await render("core.tab.type", { ...values, vswitch_on_command: ["turn on now", "select_option/option:comfort"] }, { services, draft: { dirty: true, saving: false, messages: [] } });
    const raw = controls(rows(root)[0]);
    expect(raw).toHaveLength(1);
    expect(raw[0]?.value).toBe("turn on now");
    (raw[0] as MockHaElement).change("turn_on");
    expect(proposals.at(-1)).toEqual({ vswitch_on_command: ["turn_on", "select_option/option:comfort"] });
    await update(element, { values });
    expect(controls(rows(root)[0])[0]).toBe(raw[0]);
    await update(element, { draft: { dirty: false, saving: false, messages: [] } });
    expect(optionsOf(controls(rows(root)[0])[0])).toEqual(["turn_on", "turn_off", "toggle"]);
  });

  it("shows the commands as text when Home Assistant does not give its services", async () => {
    const { root } = await render("core.tab.type", values);
    expect(controls(rows(root)[1]).map((control) => control.value)).toEqual(["select_option/option:comfort"]);
  });
});

describe("the services of the central boiler", () => {
  const services = {
    climate: { turn_on: {}, turn_off: {}, set_hvac_mode: {}, set_temperature: {}, set_fan_mode: {} },
    input_boolean: { turn_on: {}, turn_off: {}, toggle: {} },
    switch: { turn_on: {}, turn_off: {}, toggle: {} },
  };
  const boiler = (service?: string) => ({ thermostat_type: "thermostat_central_config", use_central_boiler_feature: true, ...(service === undefined ? {} : { central_boiler_activation_service: service }) });
  const field = (root: ShadowRoot) => find(root, '.boiler-service[data-key="central_boiler_activation_service"]') as HTMLElement;
  const controls = (root: ShadowRoot) => findAll<MockHaElement>(field(root), "ha-selector");
  const optionsOf = (control: MockHaElement | undefined) => (control?.selector as { select: { options: { value: string }[] } }).select.options.map((option) => option.value);
  const update = async (element: HTMLElement, properties: Record<string, unknown> = {}) => {
    Object.assign(element, properties);
    await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  };

  it("reads a stored service into the entity, the actions of its domain, the attribute and the value", async () => {
    const { root } = await render("core_central_boiler.general.main", boiler("input_boolean.boiler/input_boolean.turn_on"), { services });
    const [entity, action] = controls(root);
    expect(entity?.selector).toEqual({ entity: {} });
    expect(entity?.value).toBe("input_boolean.boiler");
    expect(optionsOf(action)).toEqual(["turn_on", "turn_off", "toggle"]);
    expect(action?.value).toBe("turn_on");
    expect(find(field(root), "ha-alert")).toBeNull();
  });

  it("keeps an entity picked before its action, then stores the action with its domain", async () => {
    const { element, root, proposals } = await render("core_central_boiler.general.main", boiler(), { services });
    expect(controls(root)).toHaveLength(1);
    (controls(root)[0] as MockHaElement).change("climate.boiler");
    await update(element);
    const [entity, action] = controls(root);
    expect(entity?.value).toBe("climate.boiler");
    expect(optionsOf(action)).toEqual(["turn_on", "turn_off", "set_hvac_mode", "set_temperature", "set_fan_mode"]);
    (action as MockHaElement).change("set_temperature");
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: "climate.boiler/climate.set_temperature" });
    await update(element, { values: boiler("climate.boiler/climate.set_temperature") });
    const value = controls(root)[2] as MockHaElement;
    expect(value.selector).toMatchObject({ number: {} });
    value.change(21);
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: "climate.boiler/climate.set_temperature/temperature:21" });
  });

  it("clears the action, the attribute and the value when the entity changes domain", async () => {
    const { element, root, proposals } = await render("core_central_boiler.general.main", boiler("climate.boiler/climate.set_temperature/temperature:21"), { services });
    (controls(root)[0] as MockHaElement).change("climate.other");
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: "climate.other/climate.set_temperature/temperature:21" });
    (controls(root)[0] as MockHaElement).change("switch.boiler");
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: null });
    await update(element, { values: boiler() });
    const [entity, action] = controls(root);
    expect(entity?.value).toBe("switch.boiler");
    expect(action?.value).toBeUndefined();
    expect(optionsOf(action)).toEqual(["turn_on", "turn_off", "toggle"]);
  });

  it("keeps an action of another domain with a warning, and shows an error for an attribute without a value", async () => {
    const { element, root, proposals } = await render("core_central_boiler.general.main", boiler("switch.boiler/homeassistant.turn_on"), { services });
    const [, action, attribute] = controls(root);
    expect(action?.value).toBe("homeassistant.turn_on");
    expect(find(field(root), 'ha-alert[alert-type="warning"]')?.textContent).toContain("does not offer this action");
    (attribute as MockHaElement).change("entity_id");
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: "switch.boiler/homeassistant.turn_on/entity_id" });
    await update(element, { values: boiler("switch.boiler/homeassistant.turn_on/entity_id") });
    expect(find(field(root), 'ha-alert[alert-type="error"]')?.textContent).toContain("requires a value");
  });

  it("keeps the same controls while the user types an attribute and its value, with no error for a space", async () => {
    const { element, root, proposals } = await render("core_central_boiler.general.main", boiler("climate.boiler/climate.set_fan_mode/fan_mode"), { services });
    const before = controls(root);
    (before[3] as MockHaElement).change("lo w:/");
    expect(proposals.at(-1)).toEqual({ central_boiler_activation_service: "climate.boiler/climate.set_fan_mode/fan_mode:low" });
    await update(element, { values: boiler("climate.boiler/climate.set_fan_mode/fan_mode:low") });
    await update(element, { values: boiler("climate.boiler/climate.set_fan_mode/fan_mode:lo w") });
    const after = controls(root);
    expect(after).toHaveLength(4);
    after.forEach((control, index) => expect(control).toBe(before[index]));
    expect(find(field(root), "ha-alert")).toBeNull();
  });

  it("shows a service with a template as it is in a text field", async () => {
    const template = 'climate.boiler/climate.set_temperature/temperature:{{ states("sensor.t") | float(20) + 1 }}';
    const { root } = await render("core_central_boiler.general.main", boiler(template), { services });
    expect(controls(root).map((control) => control.value)).toEqual([template]);
  });

  it("stores the delays as numbers of seconds", async () => {
    const { root } = await render("core_central_boiler.general.main", { thermostat_type: "thermostat_central_config", use_central_boiler_feature: true });
    expect(selector(root, "central_boiler_activation_delay_sec").selector).toMatchObject({ number: { unit_of_measurement: "s" } });
  });
});

describe("the groups, the entities and the presets", () => {
  it("opens the group of the settings of Auto TPI when one of its fields is refused", async () => {
    const values = { ...SWITCH, use_tpi_central_config: false, auto_tpi_mode: true };
    const closed = await render("core_tpi.tab.main", values);
    expect((find(closed.root, "ha-expansion-panel") as MockHaElement).expanded).toBe(false);
    const refused = await render("core_tpi.tab.main", values, { errors: { heater_heating_time: "out_of_range" } });
    const panel = find(refused.root, "ha-expansion-panel") as MockHaElement;
    expect(panel.expanded).toBe(true);
    expect(find(panel, 'ha-alert[alert-type="error"]')).not.toBeNull();
  });

  it("opens the card of an entity of the central configuration in Home Assistant, and of no unknown entity", async () => {
    const opened: unknown[] = [];
    window.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail));
    const { root } = await render("core.tab.main", { ...SWITCH, use_main_central_config: true }, { central: { ...CENTRAL, external_temperature_sensor_entity_id: "sensor.outdoor" } });
    (find(root, ".chip-value .entity-link") as HTMLElement).click();
    expect(opened).toEqual([{ entityId: "sensor.outdoor" }]);
    const unknown = await render("core.tab.main", { ...SWITCH, use_main_central_config: true }, { central: { ...CENTRAL, external_temperature_sensor_entity_id: "sensor.gone" } });
    expect(find(unknown.root, ".chip-value .entity-link")).toBeNull();
  });

  it("shows the temperatures of the presets in compact cells of the table, not with the number selector, with their unit and limits", async () => {
    host.hass.setWebSocketHandler((message) => {
      if (message["type"] === "vtherm_dashboard/get_thermostats") {
        return { thermostats: [], has_central_config: true, central_config_id: "central", supported_config_version: [2, 5] };
      }
      return { presets: [{ preset: "eco_temp", value: 17, entity_id: "number.eco", min: 7, max: 35, step: 0.1, unit: "°C" }] };
    });
    const { element, proposals } = await render("core_presets.tab.main", { ...SWITCH, use_presets_central_config: false });
    const root = element.shadowRoot as ShadowRoot;
    await vi.waitFor(() => expect(find(root, 'td[data-key="preset:eco_temp"] input')).not.toBeNull());
    const eco = find(root, 'td[data-key="preset:eco_temp"] input') as HTMLInputElement;
    expect(findAll(root, ".preset-table ha-selector")).toEqual([]);
    expect([eco.type, eco.getAttribute("min"), eco.getAttribute("max"), eco.getAttribute("step"), eco.value]).toEqual(["number", "7", "35", "0.1", "17"]);
    expect(find(root, "td .unit")?.textContent).toBe("°C");
    eco.value = "17.5";
    eco.dispatchEvent(new Event("change"));
    expect(proposals).toEqual([{ "preset:eco_temp": 17.5 }]);
  });

  it("offers the humidity sensor that Versatile Thermostat detects with a button of Home Assistant", async () => {
    host.hass.setWebSocketHandler(() => ({ entity_id: "sensor.salon_humidity" }));
    const { element, proposals } = await render("core_humidity.tab.main", { ...SWITCH, temperature_sensor_entity_id: "sensor.indoor", use_humidity_feature: true });
    const root = element.shadowRoot as ShadowRoot;
    await vi.waitFor(() => expect(find(root, "ha-button")).not.toBeNull());
    (find(root, "ha-button") as HTMLElement).click();
    expect(proposals).toEqual([{ humidity_sensor_entity_id: "sensor.salon_humidity" }]);
  });
});

describe("the settings per underlying device with the controls of Home Assistant", () => {
  const VALVES = { thermostat_type: "thermostat_over_climate", auto_regulation_mode: "auto_regulation_valve", underlying_entity_ids: ["climate.ac", "climate.b"] };
  const cardSelector = (root: ShadowRoot, index: number, key: string) => find<MockHaElement>(root, `.device-card[data-index="${index}"] .device-field[data-key="${key}"] ha-selector`) as MockHaElement;

  it("draws an entity picker for one entity and a number box in percent in each card", async () => {
    host.hass.setState("number.o2", "0", { max: 200 });
    const { root } = await render("core_valve_regulation.tab.main", { ...VALVES, opening_degree_entity_ids: ["number.o1", "number.o2"], max_opening_degrees: "90" });
    expect(Object.keys(cardSelector(root, 0, "opening_degree_entity_ids").selector as object)).toEqual(["entity"]);
    expect(cardSelector(root, 0, "opening_degree_entity_ids").value).toBe("number.o1");
    expect(cardSelector(root, 1, "max_opening_degrees").selector).toEqual({ number: { min: 0, max: 200, step: 1, mode: "box", unit_of_measurement: "%" } });
    expect(cardSelector(root, 0, "max_opening_degrees").value).toBe(90);
    expect(cardSelector(root, 1, "max_opening_degrees").value).toBeUndefined();
  });

  it("proposes the value of a card in the stored format of Versatile Thermostat", async () => {
    const { root, proposals } = await render("core_valve_regulation.tab.main", { ...VALVES, opening_degree_entity_ids: ["number.o1"], min_opening_degrees: "" });
    cardSelector(root, 1, "opening_degree_entity_ids").change("number.o2");
    cardSelector(root, 1, "min_opening_degrees").change(15);
    expect(proposals).toEqual([{ opening_degree_entity_ids: ["number.o1", "number.o2"] }, { min_opening_degrees: "0,15" }]);
  });

  it("names the entity of the synchronization after what it receives: the calibration offset, or the temperature", async () => {
    const calibration = await render("core_sync_temp.tab.main", { thermostat_type: "thermostat_over_climate", sync_device_internal_temp: true, underlying_entity_ids: ["climate.ac"] });
    const temperature = await render("core_sync_temp.tab.main", { thermostat_type: "thermostat_over_climate", sync_device_internal_temp: true, sync_with_calibration: false, underlying_entity_ids: ["climate.ac"] });
    expect(cardSelector(calibration.root, 0, "sync_entity_ids").label).not.toBe(cardSelector(temperature.root, 0, "sync_entity_ids").label);
  });

  it("gives the regulation threshold in percent when the thermostat drives valves, and in degrees otherwise", async () => {
    const valves = await render("core_valve_regulation.tab.main", { ...VALVES });
    expect((selector(valves.root, "auto_regulation_dtemp").selector as { number: { unit_of_measurement?: string } }).number.unit_of_measurement).toBe("%");
    const climate = await render("core.tab.type", { thermostat_type: "thermostat_over_climate", auto_regulation_mode: "auto_regulation_strong" });
    expect((selector(climate.root, "auto_regulation_dtemp").selector as { number: { unit_of_measurement?: string } }).number.unit_of_measurement).toBe("°C");
  });
});
