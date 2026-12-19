/**
 * Active alerts read from a Versatile Thermostat `climate` entity, shared by thermostat tiles, the thermostat Alerts widget, and the
 * global Thermostats summary widget so every surface agrees on which thermostats are in alert, why, and at what severity.
 */

type Attributes = Readonly<Record<string, unknown>>;

/** Minimal shape of a Home Assistant entity state read by alert evaluation. */
export interface AlertEntityState {
  readonly state: string;
  readonly attributes: Attributes;
}

/** Severity of a thermostat alert: critical faults use `error`, operational warnings use `warning`. */
export type AlertSeverity = "error" | "warning";

/** Canonical active alert codes synchronized across tiles, Alerts widget, and Summary widget. */
export type ThermostatAlertCode =
  | "safety_detected"
  | "heating_failure"
  | "cooling_failure"
  | "underlying_unavailable"
  | "overpowering_detected"
  | "not_ready"
  | "inhibition";

/** One active alert on a thermostat with its severity and icon. */
export interface ActiveThermostatAlert {
  readonly code: ThermostatAlertCode;
  readonly severity: AlertSeverity;
  readonly icon: string;
}

/** Active alerts of a thermostat, ordered with critical errors before warnings, plus supporting details for tooltips. */
export interface ThermostatAlertSummary {
  readonly items: readonly ActiveThermostatAlert[];
  /** Highest active severity across `items`: `error` if any critical alert is active, else `warning`. */
  readonly severity: AlertSeverity;
  readonly unavailableEquipment: readonly string[];
  readonly notInitializedEquipment: readonly string[];
  readonly inhibitionTooltip: string;
}

/** Metadata of every canonical thermostat alert code. */
export const THERMOSTAT_ALERT_META: Readonly<Record<ThermostatAlertCode, { readonly severity: AlertSeverity; readonly icon: string }>> = {
  safety_detected: { severity: "error", icon: "mdi:shield-alert" },
  heating_failure: { severity: "error", icon: "mdi:radiator-off" },
  cooling_failure: { severity: "error", icon: "mdi:snowflake-off" },
  underlying_unavailable: { severity: "error", icon: "mdi:power-plug-off" },
  overpowering_detected: { severity: "warning", icon: "mdi:flash-alert" },
  not_ready: { severity: "warning", icon: "mdi:progress-alert" },
  inhibition: { severity: "warning", icon: "mdi:hand-back-left-off" },
};

const isRecord = (value: unknown): value is Attributes => typeof value === "object" && value !== null && !Array.isArray(value);
const textOf = (value: unknown): string | undefined => (typeof value === "string" && value !== "" && value !== "None" ? value : undefined);
const listOf = (value: unknown): readonly string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

/**
 * Evaluate the active alerts of a Versatile Thermostat `climate` entity, or `undefined` when the entity is missing, unavailable,
 * unknown, or has no active alert. Informational messages (such as open-window eco setpoint or motion activity) are excluded.
 *
 * @param state - Live Home Assistant state of the thermostat's `climate` entity.
 */
export function thermostatAlertsOf(state: AlertEntityState | undefined): ThermostatAlertSummary | undefined {
  if (state === undefined || state.state === "unavailable" || state.state === "unknown") {
    return undefined;
  }
  const attributes = state.attributes;
  const specific = isRecord(attributes["specific_states"]) ? attributes["specific_states"] : {};
  const safety = isRecord(attributes["safety_manager"]) ? attributes["safety_manager"] : undefined;
  const failure = isRecord(attributes["heating_failure_detection_manager"]) ? attributes["heating_failure_detection_manager"] : undefined;
  const inhibition = isRecord(specific["inhibition"]) ? specific["inhibition"] : undefined;

  const messages = listOf(specific["messages"]);
  const unavailableEquipment = listOf(specific["unavailable_underlying_entities"]);
  const notInitializedEquipment = listOf(specific["not_initialized_entities"]);
  const inhibitionTooltip =
    inhibition === undefined ? "" : [textOf(inhibition["command_gate"]), textOf(inhibition["last_error_code"])].filter((part): part is string => part !== undefined).join(" · ");

  const items: ActiveThermostatAlert[] = [];
  const push = (code: ThermostatAlertCode): void => {
    const meta = THERMOSTAT_ALERT_META[code];
    items.push({ code, severity: meta.severity, icon: meta.icon });
  };

  // Critical alerts first so they lead both tiles and summary lists.
  if (messages.includes("safety_detected") || safety?.["safety_state"] === "on") {
    push("safety_detected");
  }
  if (failure?.["heating_failure_state"] === "on") {
    push("heating_failure");
  }
  if (failure?.["cooling_failure_state"] === "on") {
    push("cooling_failure");
  }
  if (messages.includes("underlying_unavailable") || unavailableEquipment.length > 0) {
    push("underlying_unavailable");
  }

  // Operational warnings.
  if (messages.includes("overpowering_detected")) {
    push("overpowering_detected");
  }
  if (messages.includes("not_ready") || messages.includes("not_initialized") || attributes["is_ready"] === false) {
    push("not_ready");
  }
  if (inhibition?.["inhibited"] === true) {
    push("inhibition");
  }

  if (items.length === 0) {
    return undefined;
  }
  const severity: AlertSeverity = items.some((item) => item.severity === "error") ? "error" : "warning";
  return { items, severity, unavailableEquipment, notInitializedEquipment, inhibitionTooltip };
}
