/**
 * The widgets of the plugin `core` in the overview of a thermostat: the temperature, the mode and the action, and the alerts. They read
 * the `climate` entity of the thermostat; they show "—" for a value that is missing, and they never change anything.
 */

import type { AnyTranslations, Contribution } from "@vtherm/dashboard-sdk";
import { css, html } from "lit";
import type { TemplateResult } from "lit";

import { MISSING, formatNumber, temperatureUnit, withUnit } from "../../components/overview/format.ts";
import type { StateTone } from "../../components/overview/state-icon.ts";
import type { WidgetCardStatus } from "../../components/overview/widget-card.ts";
import { thermostatAlertsOf } from "../../thermostat-alerts.ts";
import { WIDGET_IDS } from "./ids.ts";
import { NativeWidget, defineWidget, existingThermostat, widgetStyles } from "./native-widget.ts";
import { climateAttributes as read, detailAttributes, isUnavailable, sensorOf } from "./runtime.ts";


/** The status of the card of a widget that reads the `climate` entity. */
function statusOf(climate: unknown): WidgetCardStatus {
  return climate === undefined || isUnavailable(climate as never) ? "unavailable" : "ready";
}

/**
 * The temperature of the room on a gauge whose marker is the setpoint that applies, the outdoor temperature, and the regulated setpoint
 * when its sensor exists. The Alerts widget says which feature changed the setpoint.
 */
export class TemperatureWidget extends NativeWidget {
  static override styles = widgetStyles;

  protected override render(): TemplateResult {
    const { climate, ...runtime } = this.runtime;
    const unit = temperatureUnit(this.hass);
    const temperature = (value: number | undefined) => ({ text: value === undefined ? MISSING : withUnit(formatNumber(this.hass, value), unit), available: value !== undefined });
    const regulated = sensorOf(this.hass, { climate, ...runtime }, "regulated_temperature");
    // An unavailable thermostat keeps its gauge, which shows "—" and says that the temperature is unavailable.
    return html`<vtherm-widget-card .heading=${this.text("widget.temperature.title")} .text=${this.text}>
      <div class="lines">
        <vtherm-gauge
          .hass=${this.hass}
          .value=${read.currentTemperature(climate)}
          .min=${read.minTemperature(climate) ?? 7}
          .max=${read.maxTemperature(climate) ?? 35}
          .marker=${read.targetTemperature(climate)}
          .markerLabel=${this.text("widget.temperature.setpoint")}
          .label=${this.text("widget.temperature.room")}
          .unit=${unit}
          .text=${this.text}
        ></vtherm-gauge>
        <vtherm-value-row .label=${this.text("widget.temperature.outdoor")} .value=${temperature(read.extTemperature(climate))} .text=${this.text}></vtherm-value-row>
        ${regulated.entityId === undefined
          ? undefined
          : html`<vtherm-value-row
              class="regulated"
              .label=${this.text("widget.temperature.regulated")}
              .value=${temperature(isUnavailable(regulated.state) ? undefined : Number(regulated.state?.state))}
              .text=${this.text}
            ></vtherm-value-row>`}
      </div>
    </vtherm-widget-card>`;
  }
}

/** The icons of the HVAC modes and actions of Home Assistant. */
const MODE_ICONS: Readonly<Record<string, string>> = {
  heat: "mdi:fire",
  cool: "mdi:snowflake",
  off: "mdi:power",
  auto: "mdi:thermostat-auto",
  heat_cool: "mdi:sun-snowflake-variant",
  dry: "mdi:water-percent",
  fan_only: "mdi:fan",
};
const ACTION_ICONS: Readonly<Record<string, string>> = {
  heating: "mdi:fire",
  preheating: "mdi:radiator",
  cooling: "mdi:snowflake",
  drying: "mdi:water-percent",
  fan: "mdi:fan",
  idle: "mdi:pause-circle-outline",
  off: "mdi:power",
};
/** The icons of the reasons of Versatile Thermostat. A reason that is not here has the generic icon. */
const REASON_ICONS: Readonly<Record<string, string>> = {
  hvac_off_manual: "mdi:account-cancel",
  hvac_off_auto_start_stop: "mdi:timer-play-outline",
  hvac_off_window_detection: "mdi:window-open-variant",
  hvac_off_sleep_mode: "mdi:sleep",
  hvac_off_safety_detection: "mdi:shield-alert",
  hvac_off_central_mode: "mdi:home-thermometer",
  hvac_off_inhibition: "mdi:hand-back-left-off",
  hvac_fan_only_auto_start_stop: "mdi:fan",
  hvac_dry_auto_start_stop: "mdi:water-percent",
};
const GENERIC_ICON = "mdi:information-outline";

/** The HVAC mode and action, why the thermostat is in this mode, the sleep mode and the central mode. It draws no command. */
export class ModeWidget extends NativeWidget {
  static override styles = widgetStyles;

  /** The translated text of a code of a list, or the code itself when the catalog does not know it. */
  private codeText(prefix: string, code: string): string {
    return this.knows(`${prefix}.${code}`) ? this.text(`${prefix}.${code}`) : code;
  }

  protected override render(): TemplateResult {
    const { climate } = this.runtime;
    const mode = read.hvacMode(climate);
    const action = read.hvacAction(climate);
    const reason = read.offReason(climate) ?? read.modeReason(climate);
    const central = read.lastCentralMode(climate);
    const inhibition = read.inhibition(climate);
    const fan = detailAttributes.fanMode(climate);
    const fanKey = `widget.devices.fan.${fan ?? ""}`;
    const fanText = fan === undefined ? undefined : this.text("widget.devices.fan", { mode: this.knows(fanKey) ? this.text(fanKey) : fan });
    const inhibitionTooltip = [inhibition?.commandGate, inhibition?.lastErrorCode].filter((value): value is string => value !== undefined).join(" · ");
    const modeAndAction = html`
      ${mode === undefined ? undefined : html`<vtherm-state-icon class="mode" .icon=${MODE_ICONS[mode] ?? GENERIC_ICON} .label=${this.codeText("widget.mode.hvac", mode)} tone=${mode === "off" ? "normal" : "active"}></vtherm-state-icon>`}
      ${action === undefined ? undefined : html`<vtherm-state-icon class="action" .icon=${ACTION_ICONS[action] ?? GENERIC_ICON} .label=${this.codeText("widget.mode.action", action)}></vtherm-state-icon>`}
      ${reason === undefined ? undefined : html`<vtherm-state-icon class="reason" .icon=${REASON_ICONS[reason] ?? GENERIC_ICON} .label=${this.codeText("widget.reason", reason)}></vtherm-state-icon>`}
      ${central === undefined
        ? undefined
        : html`<vtherm-state-icon class="central" .icon=${"mdi:home-thermometer"} .label=${this.text("widget.mode.central", { mode: this.codeText("widget.mode.central_mode", central) })}></vtherm-state-icon>`}
      ${fanText === undefined ? undefined : html`<vtherm-state-icon class="fan" .icon=${"mdi:fan"} .label=${fanText}></vtherm-state-icon>`}
    `;
    const status = html`
      ${read.isSleeping(climate) === true ? html`<vtherm-state-icon class="sleeping" .icon=${"mdi:sleep"} .label=${this.text("widget.mode.sleeping")}></vtherm-state-icon>` : undefined}
      ${inhibition?.inhibited === undefined
        ? undefined
        : html`<vtherm-state-icon
            class="inhibition ${inhibition.inhibited ? "active" : "inactive"}"
            .icon=${inhibition.inhibited ? "mdi:hand-back-left-off" : "mdi:hand-back-left"}
            .label=${this.text(inhibition.inhibited ? "widget.inhibition.active" : "widget.inhibition.inactive")}
            .tooltip=${inhibitionTooltip}
            tone=${inhibition.inhibited ? "warning" : "success"}
          ></vtherm-state-icon>`}
      ${this.presentation === "status" && action === "fan"
        ? html`<vtherm-state-icon class="ventilation-action" .icon=${ACTION_ICONS[action] ?? GENERIC_ICON} .label=${this.codeText("widget.mode.action", action)}></vtherm-state-icon>`
        : undefined}
    `;
    if (this.presentation === "mode-action") {
      return html`<div class="lines">${modeAndAction}</div>`;
    }
    if (this.presentation === "status") {
      return html`<div class="lines">${status}</div>`;
    }
    return html`<vtherm-widget-card .heading=${this.text("widget.mode.title")} .status=${statusOf(climate)} .text=${this.text}>
      <div class="lines">
        ${modeAndAction}
        ${status}
      </div>
    </vtherm-widget-card>`;
  }
}

/** The messages that are critical alerts: drawn with the color of an error. */
const ERROR_MESSAGES = new Set(["safety_detected", "underlying_unavailable", "hvac_off_safety_detection", "heating_failure", "cooling_failure"]);
/** The messages that are operational warnings: drawn with the color of a warning. The others inform. */
const WARNING_MESSAGES = new Set(["overpowering_detected", "not_initialized", "not_ready", "inhibition", "hvac_off_inhibition"]);
const MESSAGE_ICONS: Readonly<Record<string, string>> = {
  overpowering_detected: "mdi:flash-alert",
  safety_detected: "mdi:shield-alert",
  heating_failure: "mdi:radiator-off",
  cooling_failure: "mdi:snowflake-off",
  not_ready: "mdi:progress-alert",
  inhibition: "mdi:hand-back-left-off",
  target_temp_window_eco: "mdi:window-open-variant",
  target_temp_window_frost: "mdi:window-open-variant",
  target_temp_power: "mdi:flash-alert",
  target_temp_central_mode: "mdi:home-thermometer",
  target_temp_activity_detected: "mdi:motion-sensor",
  target_temp_activity_not_detected: "mdi:motion-sensor-off",
  target_temp_absence_detected: "mdi:account-off",
  target_temp_timed_preset: "mdi:timer-outline",
  not_initialized: "mdi:progress-alert",
  underlying_unavailable: "mdi:power-plug-off",
  ...REASON_ICONS,
};

/**
 * The messages of the thermostat, whether it is ready, its equipment that is unavailable, the age of its measures and the inhibition.
 * Without anything to say, "No alert" with a check mark.
 */
export class AlertsWidget extends NativeWidget {
  static override styles = [
    widgetStyles,
    css`
      .measure {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 4px 8px;
        min-width: 0;
      }
      .measure.old vtherm-age {
        --secondary-text-color: var(--warning-color);
      }
    `,
  ];

  /** Clock of the ages, replaced in the tests. */
  now: () => number = Date.now;

  private messageText(code: string): string {
    if (code === "heating_failure" || code === "cooling_failure" || code === "not_ready") {
      return this.text(`widget.alerts.${code}`);
    }
    if (code === "inhibition") {
      return this.text("widget.alerts.inhibited");
    }
    if (this.knows(`widget.alerts.message.${code}`)) {
      return this.text(`widget.alerts.message.${code}`);
    }
    return this.knows(`widget.reason.${code}`) ? this.text(`widget.reason.${code}`) : code;
  }

  /** A measure and its age, with a warning when it is older than the safety delay of the thermostat. */
  private renderMeasure(kind: "room" | "outdoor", date: string | undefined, delayMin: number | undefined): TemplateResult {
    const time = date === undefined ? Number.NaN : Date.parse(date);
    const old = delayMin !== undefined && Number.isFinite(time) && this.now() - time > delayMin * 60_000;
    const label = this.text(`widget.alerts.${kind}_measure`);
    const icon = old ? "mdi:clock-alert-outline" : kind === "room" ? "mdi:home-thermometer" : "mdi:sun-thermometer";
    return html`<div class="measure ${kind} ${old ? "old" : ""}">
      <vtherm-state-icon
        class="measure-label"
        .icon=${icon}
        .label=${old ? this.text("widget.alerts.old_measure", { label }) : label}
        tone=${old ? "warning" : "normal"}
      ></vtherm-state-icon>
      <vtherm-age .hass=${this.hass} .date=${date} .now=${this.now}></vtherm-age>
    </div>`;
  }

  protected override render(): TemplateResult {
    const { climate } = this.runtime;
    const messages = read.messages(climate);
    const active = thermostatAlertsOf(climate);
    const notInitialized = active?.notInitializedEquipment ?? read.notInitialized(climate);
    const unavailable = active?.unavailableEquipment ?? read.unavailableUnderlyings(climate);
    const tooltipOf = (code: string) =>
      code === "not_initialized" || code === "not_ready"
        ? notInitialized.join(", ")
        : code === "underlying_unavailable"
          ? unavailable.join(", ")
          : code === "inhibition"
            ? active?.inhibitionTooltip ?? ""
            : "";
    const toneOf = (code: string): StateTone => (ERROR_MESSAGES.has(code) ? "error" : WARNING_MESSAGES.has(code) ? "warning" : "normal");
    const alerts: { readonly code: string; readonly icon: string; readonly label: string; readonly tooltip: string; readonly tone: StateTone }[] = messages.map((code) => ({
      code,
      icon: MESSAGE_ICONS[code] ?? GENERIC_ICON,
      label: this.messageText(code),
      tooltip: tooltipOf(code),
      tone: toneOf(code),
    }));
    // Append active alerts from the shared evaluator that are not already represented by an entry in `messages`.
    for (const item of active?.items ?? []) {
      if (item.code === "safety_detected" && !messages.includes("safety_detected")) {
        alerts.push({ code: item.code, icon: item.icon, label: this.messageText("safety_detected"), tooltip: "", tone: item.severity });
      } else if ((item.code === "heating_failure" || item.code === "cooling_failure") && !messages.includes(item.code)) {
        alerts.push({ code: item.code, icon: item.icon, label: this.text(`widget.alerts.${item.code}`), tooltip: "", tone: item.severity });
      } else if (item.code === "not_ready" && !messages.includes("not_initialized") && !messages.includes("not_ready")) {
        alerts.push({ code: item.code, icon: item.icon, label: this.text("widget.alerts.not_ready"), tooltip: notInitialized.join(", "), tone: item.severity });
      } else if (item.code === "underlying_unavailable" && !messages.includes("underlying_unavailable")) {
        alerts.push({ code: item.code, icon: item.icon, label: this.messageText("underlying_unavailable"), tooltip: unavailable.join(", "), tone: item.severity });
      } else if (item.code === "inhibition" && !messages.includes("inhibition")) {
        alerts.push({ code: item.code, icon: item.icon, label: this.text("widget.alerts.inhibited"), tooltip: active?.inhibitionTooltip ?? "", tone: item.severity });
      }
    }
    const delay = read.safetyDelayMin(climate);
    const alertContent =
      alerts.length === 0
        ? html`<vtherm-state-icon class="none" .icon=${"mdi:check-circle-outline"} .label=${this.text("widget.alerts.none")} tone="success"></vtherm-state-icon>`
        : alerts.map((alert) => html`<vtherm-state-icon class="alert" data-code=${alert.code} .icon=${alert.icon} .label=${alert.label} .tooltip=${alert.tooltip} tone=${alert.tone}></vtherm-state-icon>`);
    const measures = html`${this.renderMeasure("room", read.lastTemperatureDate(climate), delay)} ${this.renderMeasure("outdoor", read.lastExtTemperatureDate(climate), delay)}`;
    if (this.presentation === "status") {
      return html`<div class="lines">${measures}</div>`;
    }
    const body = this.presentation === "details" ? alertContent : html`${alertContent}${measures}`;
    return html`<vtherm-widget-card .heading=${this.text("widget.alerts.title")} .status=${statusOf(climate)} .text=${this.text}>
      <div class="lines">${body}</div>
    </vtherm-widget-card>`;
  }
}

/**
 * Define the widgets of `core` and give their contributions: first the temperature, then the mode, then the alerts. They are shown for
 * every thermostat that exists: it always has its `climate` entity, and the card says "unavailable" while it is missing.
 *
 * @param translations - The translations of the plugin `core`.
 */
export function coreWidgets(translations: AnyTranslations): Contribution<"thermostat_widget">[] {
  defineWidget("core-widget-temperature", TemperatureWidget, translations);
  defineWidget("core-widget-mode", ModeWidget, translations);
  defineWidget("core-widget-alerts", AlertsWidget, translations);
  return [
    { id: WIDGET_IDS.temperature, component: "core-widget-temperature", placement: { first: true }, visible: existingThermostat },
    { id: WIDGET_IDS.mode, component: "core-widget-mode", placement: { after: WIDGET_IDS.temperature }, visible: existingThermostat },
    { id: WIDGET_IDS.alerts, component: "core-widget-alerts", placement: { after: WIDGET_IDS.mode }, visible: existingThermostat },
  ];
}
