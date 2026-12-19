/** Unit tests for the shared thermostat alert evaluator. */
import { describe, expect, it } from "vitest";

import { thermostatAlertsOf } from "../src/thermostat-alerts.ts";

describe("thermostatAlertsOf", () => {
  it("returns undefined for missing, unavailable, unknown, or healthy entities", () => {
    expect(thermostatAlertsOf(undefined)).toBeUndefined();
    expect(thermostatAlertsOf({ state: "unavailable", attributes: { safety_manager: { safety_state: "on" } } })).toBeUndefined();
    expect(thermostatAlertsOf({ state: "unknown", attributes: { is_ready: false } })).toBeUndefined();
    expect(
      thermostatAlertsOf({
        state: "heat",
        attributes: {
          is_ready: true,
          safety_manager: { safety_state: "off" },
          heating_failure_detection_manager: { heating_failure_state: "off", cooling_failure_state: "off" },
          specific_states: { messages: ["target_temp_window_eco", "target_temp_activity_detected", "hvac_off_manual"] },
        },
      }),
    ).toBeUndefined();
  });

  it("detects safety mode from messages or safety_manager without duplicating", () => {
    const fromMessage = thermostatAlertsOf({ state: "off", attributes: { specific_states: { messages: ["safety_detected"] } } });
    const fromManager = thermostatAlertsOf({ state: "off", attributes: { safety_manager: { safety_state: "on" } } });
    const fromBoth = thermostatAlertsOf({
      state: "off",
      attributes: { safety_manager: { safety_state: "on" }, specific_states: { messages: ["safety_detected"] } },
    });
    for (const result of [fromMessage, fromManager, fromBoth]) {
      expect(result?.severity).toBe("error");
      expect(result?.items).toEqual([{ code: "safety_detected", severity: "error", icon: "mdi:shield-alert" }]);
    }
  });

  it("detects heating failure and cooling failure as error alerts", () => {
    const result = thermostatAlertsOf({
      state: "heat",
      attributes: { heating_failure_detection_manager: { heating_failure_state: "on", cooling_failure_state: "on" } },
    });
    expect(result?.severity).toBe("error");
    expect(result?.items).toEqual([
      { code: "heating_failure", severity: "error", icon: "mdi:radiator-off" },
      { code: "cooling_failure", severity: "error", icon: "mdi:snowflake-off" },
    ]);
  });

  it("detects unavailable equipment from message or list without duplicating", () => {
    const result = thermostatAlertsOf({
      state: "heat",
      attributes: { specific_states: { messages: ["underlying_unavailable"], unavailable_underlying_entities: ["switch.heater_1"] } },
    });
    expect(result?.severity).toBe("error");
    expect(result?.items).toEqual([{ code: "underlying_unavailable", severity: "error", icon: "mdi:power-plug-off" }]);
    expect(result?.unavailableEquipment).toEqual(["switch.heater_1"]);
  });

  it("classifies load shedding, not ready, and inhibition as warnings and keeps details", () => {
    const result = thermostatAlertsOf({
      state: "heat",
      attributes: {
        is_ready: false,
        specific_states: {
          messages: ["overpowering_detected", "not_initialized"],
          not_initialized_entities: ["switch.a"],
          inhibition: { inhibited: true, command_gate: "closed", last_error_code: "pellet_empty" },
        },
      },
    });
    expect(result?.severity).toBe("warning");
    expect(result?.items.map((item) => [item.code, item.severity])).toEqual([
      ["overpowering_detected", "warning"],
      ["not_ready", "warning"],
      ["inhibition", "warning"],
    ]);
    expect(result?.notInitializedEquipment).toEqual(["switch.a"]);
    expect(result?.inhibitionTooltip).toBe("closed · pellet_empty");
  });

  it("recognizes and deduplicates both not-ready message codes", () => {
    const fromMessage = thermostatAlertsOf({ state: "heat", attributes: { specific_states: { messages: ["not_ready"] } } });
    const result = thermostatAlertsOf({
      state: "heat",
      attributes: { is_ready: false, specific_states: { messages: ["not_ready", "not_initialized"] } },
    });
    expect(fromMessage?.items.map((item) => item.code)).toEqual(["not_ready"]);
    expect(result?.items.map((item) => item.code)).toEqual(["not_ready"]);
    expect(result?.severity).toBe("warning");
  });

  it("orders critical alerts before warnings and promotes overall severity to error", () => {
    const result = thermostatAlertsOf({
      state: "heat",
      attributes: {
        heating_failure_detection_manager: { cooling_failure_state: "on" },
        specific_states: { messages: ["overpowering_detected"] },
      },
    });
    expect(result?.severity).toBe("error");
    expect(result?.items.map((item) => item.code)).toEqual(["cooling_failure", "overpowering_detected"]);
  });
});
