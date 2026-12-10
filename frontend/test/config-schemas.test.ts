import { afterEach, describe, expect, it, vi } from "vitest";

import description from "../../custom_components/vtherm_dashboard/vtherm-config-schemas.json" with { type: "json" };
import { loadServerForms } from "../src/config/config-schemas.ts";
import { fieldsOf, useEmbeddedForms } from "../src/native/schemas.ts";

const COMMAND = "vtherm_dashboard/get_config_schemas";

/** The shipped description, with `smartpi` registered. */
function withSmartpi(): unknown {
  const schemas = structuredClone(description) as unknown as Record<string, Record<string, unknown>[]>;
  for (const field of Object.values(schemas).flat()) {
    if (field["key"] === "proportional_function") {
      field["options"] = ["tpi", "smartpi"];
    }
  }
  return schemas;
}

const algorithms = () => fieldsOf("build_step_thermostat_switch_schema").find((field) => field.key === "proportional_function")?.options;

afterEach(() => {
  useEmbeddedForms();
});

describe("the reader of the forms of the backend", () => {
  it("reads the forms once per connection and gives them to the tabs", async () => {
    const connection = {};
    const callWS = vi.fn(async () => ({ schemas: withSmartpi() }));
    expect(await loadServerForms({ callWS, connection } as never)).toBe(true);
    expect(algorithms()).toEqual(["tpi", "smartpi"]);
    // Home Assistant gives a new `hass` at each change of a state, on the same connection.
    expect(await Promise.all([loadServerForms({ callWS, connection } as never), loadServerForms({ callWS, connection } as never)])).toEqual([true, true]);
    expect(callWS).toHaveBeenCalledTimes(1);
    expect(callWS).toHaveBeenCalledWith({ type: COMMAND });
    await loadServerForms({ callWS, connection: {} } as never);
    expect(callWS).toHaveBeenCalledTimes(2);
  });

  it("shares a read in progress", async () => {
    const callWS = vi.fn(async () => ({ schemas: withSmartpi() }));
    const hass = { callWS } as never;
    await Promise.all([loadServerForms(hass), loadServerForms(hass)]);
    expect(callWS).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["an older backend", { code: "unknown_command", message: "Unknown command." }],
    ["an error", new Error("lost")],
  ])("keeps the built-in forms after a failure of %s, and tries again at the next call", async (_name, error) => {
    const connection = {};
    const callWS = vi.fn(async (): Promise<unknown> => Promise.reject(error));
    expect(await loadServerForms({ callWS, connection } as never)).toBe(false);
    expect(algorithms()).toEqual(["tpi"]);
    callWS.mockResolvedValueOnce({ schemas: withSmartpi() });
    expect(await loadServerForms({ callWS, connection } as never)).toBe(true);
    expect(callWS).toHaveBeenCalledTimes(2);
    expect(algorithms()).toEqual(["tpi", "smartpi"]);
  });
});
