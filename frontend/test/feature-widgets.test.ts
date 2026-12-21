// @vitest-environment happy-dom
/**
 * The four widgets of the features in the overview of a thermostat (window, motion, load shedding, lock): their declarations, their
 * place after the base widgets, and what each one shows.
 */
import type { AnyTranslations, PlacedEntry, UiPluginDefinition } from "@vtherm/dashboard-sdk";
import type { FakeHass, FakeHost } from "@vtherm/dashboard-sdk/testing";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { rowSpanOf, spanOf } from "../src/components/widgets.ts";
import { DETAIL_WIDGET_IDS, FEATURE_WIDGET_IDS, GLOBAL_WIDGET_IDS, WIDGET_IDS } from "../src/native/widgets/ids.ts";
import { nativeHost } from "./support/native-host.ts";
import { CLIMATE, ENTRY, climateAttributes, deepFindAll, deepText, vthermHass } from "./support/vtherm-runtime.ts";
import type { VthermKind } from "./support/vtherm-runtime.ts";

let host: FakeHost;
let definitions: Map<string, UiPluginDefinition>;

beforeAll(async () => {
  ({ host, definitions } = await nativeHost());
});

afterEach(async () => {
  document.body.innerHTML = "";
  for (const definition of definitions.values()) {
    await (definition.translations as AnyTranslations).setLanguage("en");
  }
});

const F = FEATURE_WIDGET_IDS;
const FEATURES = Object.values(F);

/** The widgets of the details, tested in `detail-widgets.test.ts`: left out here. */
const DETAILS: readonly string[] = Object.values(DETAIL_WIDGET_IDS);
const notDetail = (id: string): boolean => !DETAILS.includes(id);

/** The binary sensors of the features, by translation key. */
const FEATURE_SENSORS = ["window_state", "window_bypass_state", "motion_state", "overpowering_state"] as const;

/** The entity of a binary sensor of a feature of the thermostat of the tests. */
const binary = (key: string): string => `binary_sensor.salon_${key}`;

/** The values of a thermostat with every feature on. */
const ALL_ON = {
  thermostat_type: "thermostat_over_switch",
  proportional_function: "tpi",
  use_window_feature: true,
  use_motion_feature: true,
  use_power_feature: true,
};

/** The values of a thermostat over a climate with the features that it can have. */
const CLIMATE_ON = { thermostat_type: "thermostat_over_climate", use_window_feature: true, use_motion_feature: true, use_power_feature: true };

/** The attributes of the managers of the features of a thermostat for which they all work normally. */
function managers(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    is_window_auto_configured: true,
    window_manager: { window_state: "off", window_auto_state: "off", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.salon_window" },
    motion_manager: { motion_state: "off" },
    power_manager: { overpowering_state: "off" },
    is_lock_configured: true,
    lock_manager: { is_locked: false },
    ...overrides,
  };
}

/** A thermostat with the managers and the binary sensors of its features, and `specific_states` changed as asked. */
function featureHass(kind: VthermKind = "over_switch", overrides: Record<string, unknown> = {}, specific: Record<string, unknown> = {}, language = "en"): FakeHass {
  const base = climateAttributes(kind);
  const hass = vthermHass(kind, { ...managers(overrides), specific_states: { ...(base["specific_states"] as object), ...specific } }, language);
  for (const key of FEATURE_SENSORS) {
    hass.setEntity({ entity_id: binary(key), device_id: "device_salon", platform: "versatile_thermostat", translation_key: key });
    hass.setState(binary(key), "off");
  }
  return hass;
}

/** The identifiers of the widgets that a thermostat shows, in order. */
function shown(hass: FakeHass, values: Record<string, unknown>, from: FakeHost = host): string[] {
  const type = String(values["thermostat_type"] ?? "").replace("thermostat_", "") as "over_switch";
  return from.visible(from.resolved("thermostat_widget"), { hass, thermostatId: ENTRY, thermostatType: type, values, centralValues: {} }).map((entry) => entry.id).filter(notDetail);
}

const entryOf = (id: string): PlacedEntry => host.resolved("thermostat_widget").find((entry) => entry.id === id) as PlacedEntry;

/** Show a widget for the thermostat of the tests, in a language. */
async function render(
  id: string,
  hass: FakeHass,
  language = "en",
  presentation?: string,
  values: Record<string, unknown> = {},
  centralValues: Record<string, unknown> = {},
): Promise<HTMLElement> {
  const entry = entryOf(id);
  await (definitions.get(entry.pluginId)?.translations as AnyTranslations).setLanguage(language);
  hass.setLanguage(language);
  const element = await host.render<"thermostat_widget">(entry, { thermostatId: ENTRY, hass });
  Object.assign(element, { values, centralValues });
  await (element as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
  if (presentation !== undefined) {
    (element as HTMLElement & { presentation: string }).presentation = presentation;
    await (element as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
  for (const child of deepFindAll<HTMLElement & { updateComplete?: Promise<unknown> }>(element, "*")) {
    await child.updateComplete;
  }
  return element;
}

/** The state icon of a class in a widget: its icon, its label and its color. */
function stateIcon(element: HTMLElement, selector: string): { icon: string; label: string; tone: string } | undefined {
  const icon = deepFindAll<HTMLElement & { icon: string; label: string; tone: string }>(element, `vtherm-state-icon${selector}`)[0];
  return icon === undefined ? undefined : { icon: icon.icon, label: icon.label, tone: icon.tone };
}

/** The text of the effect of the window. */
const effectOf = (element: HTMLElement): string => deepText(deepFindAll(element, "vtherm-value-row.effect")[0] as HTMLElement);

describe("the widgets of the features", () => {
  const widgets = (id: string) => (definitions.get(id)?.contributions.thermostat_widget ?? []) as readonly { id: string; placement?: unknown; visible?: unknown; size?: unknown }[];

  it("are declared by their plugins, each with a placement, a visibility condition and no size", () => {
    expect(widgets("core_window").map((widget) => widget.id)).toEqual(["core_window.widget.window"]);
    expect(widgets("core_motion").map((widget) => widget.id)).toEqual(["core_motion.widget.motion"]);
    expect(widgets("core_power").map((widget) => widget.id).filter(notDetail)).toEqual(["core_power.widget.overpowering"]);
    expect(widgets("core_lock").map((widget) => widget.id)).toEqual(["core_lock.widget.lock"]);
    for (const plugin of ["core_window", "core_motion", "core_power", "core_lock"]) {
      for (const widget of widgets(plugin).filter((candidate) => notDetail(candidate.id))) {
        expect(widget.placement, widget.id).toBeDefined();
        expect(typeof widget.visible, widget.id).toBe("function");
        expect(widget.size, widget.id).toBeUndefined();
      }
    }
  });

  it("registers the load shedding of core_power without removing its widget of the Overview page", () => {
    expect(host.resolved("thermostat_widget").filter((entry) => entry.pluginId === "core_power").map((entry) => entry.id).filter(notDetail)).toEqual([F.overpowering]);
    expect(host.resolved("global_widget").filter((entry) => entry.pluginId === "core_power").map((entry) => entry.id)).toEqual([GLOBAL_WIDGET_IDS.housePower]);
  });

  it("are declared without any problem of placement", () => {
    expect(host.issues()).toEqual([]);
  });

  it("lose the motion when core_motion is not loaded, the others keeping their place", async () => {
    const { host: without } = await nativeHost(["core_motion"]);
    const ids = without.resolved("thermostat_widget").map((entry) => entry.id).filter(notDetail);
    expect(ids).not.toContain(F.motion);
    expect(ids.slice(-3)).toEqual([F.window, F.overpowering, F.lock]);
    expect(shown(featureHass(), ALL_ON, without).slice(-3)).toEqual([F.window, F.overpowering, F.lock]);
  });

  it("go last, in their order, when the preset that they follow is not there", async () => {
    const { host: without } = await nativeHost(["core_presets"]);
    expect(without.resolved("thermostat_widget").map((entry) => entry.id).filter(notDetail)).toEqual([
      WIDGET_IDS.temperature,
      WIDGET_IDS.mode,
      WIDGET_IDS.alerts,
      WIDGET_IDS.thermostatPresence,
      WIDGET_IDS.heating,
      WIDGET_IDS.valve,
      F.window,
      F.motion,
      F.overpowering,
      F.lock,
      WIDGET_IDS.safety,
    ]);
    expect(without.issues().filter((issue) => issue.contributionId === F.window).map((issue) => issue.code)).toEqual(["target_missing"]);
  });
});

describe("the place of the widgets of the features", () => {
  it("follows the base widgets in the order window, motion, load shedding, lock", () => {
    expect(host.resolved("thermostat_widget").map((entry) => entry.id).filter(notDetail)).toEqual([...Object.values(WIDGET_IDS), ...FEATURES]);
    expect(shown(featureHass(), ALL_ON)).toEqual([WIDGET_IDS.temperature, WIDGET_IDS.mode, WIDGET_IDS.alerts, WIDGET_IDS.heating, WIDGET_IDS.preset, WIDGET_IDS.safety, F.window, F.motion, F.overpowering, F.lock]);
    expect(shown(featureHass("over_climate"), CLIMATE_ON).slice(-4)).toEqual([F.window, F.motion, F.overpowering, F.lock]);
  });

  it("keeps the motion right after the base widgets when the window detection is off", () => {
    const ids = shown(featureHass(), { ...ALL_ON, use_window_feature: false });
    expect(ids).not.toContain(F.window);
    expect(ids.slice(ids.indexOf(WIDGET_IDS.preset))).toEqual([WIDGET_IDS.preset, WIDGET_IDS.safety, F.motion, F.overpowering, F.lock]);
  });

  it("shows no card of a feature that is off", () => {
    const ids = shown(featureHass("over_switch", { is_lock_configured: false }), { thermostat_type: "thermostat_over_switch", proportional_function: "tpi" });
    expect(ids.filter((id) => FEATURES.includes(id as never))).toEqual([]);
  });

  it("gives each card one column and one row, at 1440 px and on a phone", () => {
    for (const id of FEATURES) {
      const size = (entryOf(id).contribution as { size?: undefined }).size;
      expect(size, id).toBeUndefined();
      expect(spanOf(size, 4), id).toBe("span 1");
      expect(spanOf(size, 1), id).toBe("span 1");
      expect(rowSpanOf(undefined), id).toBe("span 1");
    }
  });
});

describe("the widget Window", () => {
  it("shows the window open and its configured action", async () => {
    const hass = featureHass("over_switch", { window_manager: { window_state: "on", window_auto_state: "off", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.window" } }, { hvac_off_reason: "hvac_off_window_detection", hvac_mode_reason: "hvac_off_window_detection" });
    hass.setState(CLIMATE, "off", hass.states[CLIMATE]?.attributes ?? {});
    const element = await render(F.window, hass, "fr", undefined, { window_action: "window_turn_off" });
    expect(stateIcon(element, ".sensor")).toMatchObject({ icon: "mdi:window-open-variant", label: "Ouverte" });
    expect(effectOf(element)).toBe("Action si ouverte Eteindre");
  });

  it("shows the configured frost action", async () => {
    const hass = featureHass("over_switch");
    expect(effectOf(await render(F.window, hass, "fr", undefined, { window_action: "window_frost_temp" }))).toBe("Action si ouverte Hors gel");
  });

  it("shows the configured eco and fan-only actions", async () => {
    expect(effectOf(await render(F.window, featureHass("over_switch"), "en", undefined, { window_action: "window_eco_temp" }))).toBe("Action when open Eco");
    expect(effectOf(await render(F.window, featureHass("over_climate"), "en", undefined, { window_action: "window_fan_only" }))).toBe("Action when open Fan only");
  });

  it("shows the bypass separately from the configured action", async () => {
    const hass = featureHass("over_switch", { window_manager: { window_state: "on", window_auto_state: "off", is_window_bypass: true, window_sensor_entity_id: "binary_sensor.window" } });
    const element = await render(F.window, hass, "fr", undefined, { window_action: "window_turn_off" });
    expect(stateIcon(element, ".bypass")?.label).toBe("Contournement actif");
    expect(effectOf(element)).toBe("Action si ouverte Eteindre");
  });

  it("shows the automatic detection only when it is configured", async () => {
    expect(stateIcon(await render(F.window, featureHass()), ".auto")).toMatchObject({
      icon: "mdi:window-open-variant",
      label: "Temperature: Not detected",
    });
    expect(stateIcon(await render(F.window, featureHass("over_switch", { is_window_auto_configured: false })), ".auto")).toBeUndefined();
  });

  it("falls back to the window entity when its manager has no sensor value", async () => {
    const hass = featureHass("over_switch", { window_manager: { window_auto_state: "off", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.window" } });
    hass.setState(binary("window_state"), "on");
    expect(stateIcon(await render(F.window, hass), ".sensor")).toMatchObject({ icon: "mdi:window-open-variant", label: "Open" });
  });

  it("uses the inherited configured action instead of an instantaneous effect", async () => {
    const element = await render(F.window, featureHass(), "en", undefined, { use_window_central_config: true }, { window_action: "window_fan_only" });
    expect(effectOf(element)).toBe("Action when open Fan only");
  });

  it("does not render a None effect when no action is configured", async () => {
    expect(deepFindAll(await render(F.window, featureHass()), "vtherm-value-row.effect")).toHaveLength(0);
  });

  it("keeps unknown states in standalone widgets but omits them from Status", async () => {
    const hass = featureHass("over_switch", { window_manager: { window_state: "unknown", window_auto_state: "off", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.window" } });
    const element = await render(F.window, hass, "fr");
    expect(stateIcon(element, ".sensor")?.label).toBe("Inconnu");
    const status = await render(F.window, hass, "fr", "status");
    expect(deepFindAll(status, "vtherm-state-icon.sensor")).toHaveLength(0);
    const unknownAuto = featureHass("over_switch", { is_window_auto_configured: true, window_manager: { window_state: "off", window_auto_state: "unknown", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.window" } });
    expect(deepFindAll(await render(F.window, unknownAuto, "en", "status"), "vtherm-state-icon.auto")).toHaveLength(0);
  });

  it("omits unknown motion and load-shedding states from the shared Status card", async () => {
    const hass = featureHass("over_switch", { motion_manager: { motion_state: "unknown" }, power_manager: { overpowering_state: "unknown" } });
    for (const [id, selector] of [[F.motion, ".motion"], [F.overpowering, ".overpowering"]] as const) {
      const element = await render(id, hass, "en", "status");
      expect(deepFindAll(element, `vtherm-state-icon${selector}`)).toHaveLength(0);
    }
  });

  it("omits missing manager values rather than treating them as unavailable", async () => {
    const hass = featureHass("over_switch", {
      motion_manager: {},
      power_manager: {},
      window_manager: { window_auto_state: undefined, is_window_bypass: false, window_sensor_entity_id: "binary_sensor.window", window_state: "off" },
    });
    for (const [id, selector] of [[F.motion, ".motion"], [F.overpowering, ".overpowering"], [F.window, ".auto"]] as const) {
      expect(deepFindAll(await render(id, hass, "en", "status"), `vtherm-state-icon${selector}`)).toHaveLength(0);
    }
  });

  it("draws no button and no delay", async () => {
    const element = await render(F.window, featureHass());
    expect(deepFindAll(element, "button, ha-button, ha-switch, vtherm-age")).toHaveLength(0);
  });

  it("is hidden when the window detection is off, or its binary sensor does not exist", () => {
    expect(shown(featureHass(), { ...ALL_ON, use_window_feature: false })).not.toContain(F.window);
    expect(shown(vthermHass("over_switch", managers()), ALL_ON)).not.toContain(F.window);
  });

  it("renders unavailable feature managers in the shared-card fragment", async () => {
    const hass = featureHass("over_switch", {
      window_manager: { window_state: "unavailable", window_auto_state: "unavailable", is_window_bypass: false, window_sensor_entity_id: "binary_sensor.salon_window" },
      motion_manager: { motion_state: "unavailable" },
      power_manager: { overpowering_state: "unavailable" },
    });
    for (const [id, selector] of [[F.window, ".sensor"], [F.motion, ".motion"], [F.overpowering, ".overpowering"]] as const) {
      const element = await render(id, hass, "en", "status");
      expect(stateIcon(element, selector)?.label).toBe("unavailable");
      expect(deepFindAll(element, "vtherm-widget-card")).toHaveLength(0);
    }

    hass.setState(CLIMATE, "unavailable", climateAttributes());
    for (const [id, selector] of [[F.window, ".sensor"], [F.motion, ".motion"], [F.overpowering, ".overpowering"]] as const) {
      const element = await render(id, hass, "en", "status");
      expect(stateIcon(element, selector)?.label).toBe("unavailable");
      expect(deepFindAll(element, "vtherm-widget-card")).toHaveLength(0);
    }
  });
});

describe("the widget Motion", () => {
  it("shows the motion and the label of the preset of activity", async () => {
    const hass = featureHass("over_switch", { motion_manager: { motion_state: "on" } }, { messages: ["target_temp_activity_detected"] });
    const element = await render(F.motion, hass, "fr");
    expect(stateIcon(element, ".motion")).toMatchObject({ icon: "mdi:motion-sensor", label: "Mouvement" });
    expect(stateIcon(element, ".activity")?.label).toBe("Preset d'activité en vigueur");
  });

  it("shows No motion without the label", async () => {
    const element = await render(F.motion, featureHass(), "fr");
    expect(stateIcon(element, ".motion")).toMatchObject({ icon: "mdi:motion-sensor-off", label: "Aucun mouvement" });
    expect(stateIcon(element, ".activity")).toBeUndefined();
  });

  it("is hidden when the motion detection is off", () => {
    expect(shown(featureHass(), { ...ALL_ON, use_motion_feature: false })).not.toContain(F.motion);
  });
});

describe("the widget Load shedding", () => {
  it("shows an alert in the color of a warning while the load shedding is active", async () => {
    const element = await render(F.overpowering, featureHass("over_switch", { power_manager: { overpowering_state: "on" } }), "fr");
    expect(stateIcon(element, ".overpowering")).toEqual({ icon: "mdi:flash-alert", label: "Délestage actif", tone: "warning" });
    expect(deepFindAll(element, "[role=alert]")).toHaveLength(1);
  });

  it("shows a check mark and No load shedding otherwise", async () => {
    expect(stateIcon(await render(F.overpowering, featureHass(), "fr"), ".overpowering")).toEqual({ icon: "mdi:check-circle-outline", label: "Pas de délestage", tone: "success" });
  });

  it("is hidden when the power management is off", () => {
    expect(shown(featureHass(), { ...ALL_ON, use_power_feature: false })).not.toContain(F.overpowering);
  });
});

describe("the widget Lock", () => {
  it("shows a closed padlock and Locked", async () => {
    const element = await render(F.lock, featureHass("over_switch", { lock_manager: { is_locked: true } }, { is_locked: true }), "fr");
    expect(stateIcon(element, ".lock")).toMatchObject({ icon: "mdi:lock", label: "Verrouillé" });
    expect(deepFindAll(element, "button, ha-button, vtherm-age")).toHaveLength(0);
  });

  it("shows an open padlock and Unlocked", async () => {
    expect(stateIcon(await render(F.lock, featureHass("over_switch", {}, { is_locked: false }), "fr"), ".lock")).toMatchObject({ icon: "mdi:lock-open-variant", label: "Libre" });
  });

  it("is hidden when the lock is not configured", () => {
    expect(shown(featureHass("over_switch", { is_lock_configured: false }), ALL_ON)).not.toContain(F.lock);
  });
});

describe("the widgets of the features in German and in the dark theme", () => {
  it("draw their titles and their texts in German", async () => {
    const hass = featureHass("over_climate", {}, {}, "de");
    const titles: string[] = [];
    for (const id of FEATURES) {
      titles.push(deepFindAll(await render(id, hass, "de"), "h3")[0]?.textContent ?? "");
    }
    expect(titles).toEqual(["Fenster", "Bewegung", "Lastabwurf", "Sperre"]);
    expect(effectOf(await render(F.window, hass, "de", undefined, { window_action: "window_turn_off" }))).toBe("Aktion bei offenem Fenster Ausschalten");
    expect(stateIcon(await render(F.overpowering, hass, "de"), ".overpowering")?.label).toBe("Kein Lastabwurf");
  });

  it("color the alerts, the gauges and the bars with the variables of the theme", async () => {
    const { VThermBar, VThermGauge, VThermStateIcon } = await import("../src/components/overview/index.ts");
    for (const element of [VThermBar, VThermGauge, VThermStateIcon]) {
      const css = [(element as unknown as { styles: unknown }).styles]
        .flat(3)
        .map((style) => (style as { cssText?: string }).cssText ?? "")
        .join("\n");
      expect(css, element.name).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(/);
    }
    const icon = [(VThermStateIcon as unknown as { styles: unknown }).styles].flat(3).map((style) => (style as { cssText?: string }).cssText ?? "").join("\n");
    expect(icon).toContain("var(--warning-color)");
    vi.restoreAllMocks();
  });
});
