import { afterEach, describe, expect, it, vi } from "vitest";

import description from "../../custom_components/vtherm_dashboard/vtherm-config-schemas.json" with { type: "json" };
import type { FieldSpec, SchemaName } from "../src/native/schemas.ts";
import { allForms, fieldsOf, onFormsChange, useEmbeddedForms, useServerForms } from "../src/native/schemas.ts";

/** The shipped description, as the backend sends it, with a copy that a test can change. */
const shipped = (): Record<string, Record<string, unknown>[]> => structuredClone(description) as unknown as Record<string, Record<string, unknown>[]>;

const fieldOf = (name: SchemaName, key: string): FieldSpec | undefined => fieldsOf(name).find((field) => field.key === key);

/** The shipped description with other options for every `proportional_function` field. */
function withAlgorithms(options: string[]): Record<string, Record<string, unknown>[]> {
  const schemas = shipped();
  for (const fields of Object.values(schemas)) {
    for (const field of fields) {
      if (field["key"] === "proportional_function") {
        field["options"] = options;
      }
    }
  }
  return schemas;
}

afterEach(() => {
  useEmbeddedForms();
});

describe("the forms of the backend", () => {
  it("start as the copy built into the frontend", () => {
    expect(allForms()).toBe(description);
    expect(fieldOf("build_step_thermostat_switch_schema", "proportional_function")?.options).toEqual(["tpi"]);
  });

  it("give their values to the fields of the built-in copy, and keep the keys written by hand", () => {
    const schemas = withAlgorithms(["tpi", "smartpi"]);
    const sensor = schemas["STEP_MAIN_DATA_SCHEMA"]?.find((field) => field["key"] === "temperature_sensor_entity_id") as Record<string, unknown>;
    delete sensor["device_classes"];
    useServerForms(schemas);
    for (const name of ["build_step_thermostat_switch_schema", "build_step_thermostat_valve_schema", "build_step_valve_regulation_schema", "STEP_VALVE_REGULATION"] as const) {
      expect(fieldOf(name, "proportional_function")?.options, name).toEqual(["tpi", "smartpi"]);
    }
    expect(fieldOf("STEP_MAIN_DATA_SCHEMA", "temperature_sensor_entity_id")?.device_classes).toEqual(expect.arrayContaining(["temperature"]));
    expect(Object.keys(allForms())).toEqual(Object.keys(description));
  });

  it("ignore a form or a field that the built-in copy does not know, and keep the built-in order", () => {
    const schemas = shipped();
    schemas["STEP_UNKNOWN"] = [{ key: "anything", required: false, default: null, kind: "string" }];
    const main = schemas["STEP_MAIN_DATA_SCHEMA"] as Record<string, unknown>[];
    schemas["STEP_MAIN_DATA_SCHEMA"] = [{ key: "new_field", required: true, default: 1, kind: "integer" }, ...main.reverse()];
    useServerForms(schemas);
    expect(Object.keys(allForms())).toEqual(Object.keys(description));
    const keys = (forms: Readonly<Record<string, readonly { readonly key: unknown }[]>>) => (forms["STEP_MAIN_DATA_SCHEMA"] ?? []).map((field) => field.key);
    expect(keys(allForms())).toEqual(keys(description));
  });

  it("keep the built-in fields of a form that the backend does not give, and of an answer that is not a description", () => {
    const schemas = withAlgorithms(["tpi", "smartpi"]);
    delete schemas["STEP_VALVE_REGULATION"];
    useServerForms(schemas);
    expect(fieldOf("STEP_VALVE_REGULATION", "proportional_function")?.options).toEqual(["tpi"]);
    useServerForms("not a description");
    expect(allForms()).toEqual(description);
  });

  it("tell the listeners after each change, until they stop listening", () => {
    const listener = vi.fn(() => fieldOf("STEP_THERMOSTAT_SWITCH", "proportional_function")?.options);
    const stop = onFormsChange(listener);
    useServerForms(withAlgorithms(["tpi", "smartpi"]));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveLastReturnedWith(["tpi", "smartpi"]);
    stop();
    useEmbeddedForms();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
