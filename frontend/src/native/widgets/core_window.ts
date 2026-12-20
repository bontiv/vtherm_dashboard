/**
 * The widget of the plugin `core_window` in the overview of a thermostat: the window sensor, the automatic detection, the bypass, and what
 * an open window does to the thermostat now. It draws no button, and no remaining delay: Versatile Thermostat does not publish when a
 * window opened.
 */

import type { AnyTranslations, Contribution } from "@vtherm/dashboard-sdk";
import { html } from "lit";
import type { TemplateResult } from "lit";

import { FEATURE_WIDGET_IDS, WIDGET_IDS } from "./ids.ts";
import { NativeWidget, defineWidget, existingThermostat, sectionApplies, sectionValues, widgetStyles } from "./native-widget.ts";
import { featureAttributes, featureStateOf, isUnavailable, runtimeOf } from "./runtime.ts";
import type { FeatureState } from "./runtime.ts";

/** The icons of the window sensor, as Versatile Thermostat gives them to its binary sensor. */
const WINDOW_ICONS: Readonly<Record<FeatureState, string>> = {
  on: "mdi:window-open-variant",
  off: "mdi:window-closed-variant",
  unknown: "mdi:help-circle-outline",
  unavailable: "mdi:help-circle-outline",
};

/** The action that Versatile Thermostat applies when it detects an open window. */
const WINDOW_ACTIONS = new Set(["window_turn_off", "window_fan_only", "window_frost_temp", "window_eco_temp"]);

/** The window sensor, automatic temperature detection, bypass and configured action. */
export class WindowWidget extends NativeWidget {
  static override styles = widgetStyles;

  protected override render(): TemplateResult {
    const runtime = this.runtime;
    const { climate } = runtime;
    const climateUnavailable = isUnavailable(climate);
    const window = climateUnavailable ? undefined : featureAttributes.window(climate);
    const sensorId = runtime.entities.byKey["window_state"];
    const sensor = climateUnavailable ? "unavailable" : window?.sensor ?? featureStateOf(sensorId === undefined ? undefined : this.hass?.states[sensorId]?.state);
    const bypassId = runtime.entities.byKey["window_bypass_state"];
    const bypass = !climateUnavailable && (window?.bypass ?? (bypassId !== undefined && this.hass?.states[bypassId]?.state === "on"));
    const values = sectionValues(this.values, this.centralValues, "use_window_central_config");
    const action = values["window_action"];
    const effectValue = typeof action === "string" && WINDOW_ACTIONS.has(action) ? { text: this.text(`option.window_action.${action}`), available: true } : undefined;
    const showSensor = sensor !== undefined && !(this.presentation === "status" && sensor === "unknown");
    const auto = window?.auto;
    const showAuto = auto !== undefined && !(this.presentation === "status" && auto === "unknown");
    const autoValue = auto === undefined
      ? ""
      : auto === "unavailable"
        ? this.text("widget.unavailable")
        : this.text(`widget.window.auto_${auto === "on" ? "open" : auto === "off" ? "closed" : "unknown"}`);
    const content = html`
        ${!showSensor
          ? undefined
          : html`<vtherm-state-icon
              class="sensor ${sensor}"
              .icon=${WINDOW_ICONS[sensor]}
              .label=${sensor === "unavailable" ? this.text("widget.unavailable") : this.text(`widget.window.${sensor === "on" ? "open" : sensor === "off" ? "closed" : "unknown"}`)}
              tone=${sensor === "on" ? "active" : "normal"}
            ></vtherm-state-icon>`}
        ${!showAuto
          ? undefined
          : html`<vtherm-state-icon class="auto ${auto}" .icon=${"mdi:window-open-variant"} .label=${this.text("widget.window.auto.label", { value: autoValue })} tone=${auto === "on" ? "active" : "normal"}></vtherm-state-icon>`}
        ${bypass ? html`<vtherm-state-icon class="bypass" .icon=${"mdi:window-shutter-cog"} .label=${this.text("widget.window.bypass")}></vtherm-state-icon>` : undefined}
        ${effectValue === undefined ? undefined : html`<vtherm-value-row class="effect" .label=${this.text("widget.window.effect")} .value=${effectValue} .text=${this.text}></vtherm-value-row>`}
      `;
    return this.presentation === "status"
      ? html`<div class="lines">${content}</div>`
      : html`<vtherm-widget-card .heading=${this.text("widget.window.title")} .status=${climate === undefined || isUnavailable(climate) ? "unavailable" : "ready"} .text=${this.text}><div class="lines">${content}</div></vtherm-widget-card>`;
  }
}

/**
 * Define the widget of `core_window` and give its contribution, after the preset. It is shown when the window detection is on for the
 * thermostat and its binary sensor exists.
 *
 * @param translations - The translations of the plugin `core_window`.
 */
export function windowWidgets(translations: AnyTranslations): Contribution<"thermostat_widget">[] {
  defineWidget("core-window-widget-window", WindowWidget, translations);
  return [
    {
      id: FEATURE_WIDGET_IDS.window,
      component: "core-window-widget-window",
      placement: { after: WIDGET_IDS.preset },
      visible: (context) => existingThermostat(context) && sectionApplies("core_window", context.values) && runtimeOf(context.hass, context.thermostatId).entities.byKey["window_state"] !== undefined,
    },
  ];
}
