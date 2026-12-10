/**
 * Read the forms of Versatile Thermostat that the backend adjusted to the installation (`vtherm_dashboard/get_config_schemas`), once per
 * connection, and give them to the native tabs. See docs/reference/websocket-api.md.
 */

import type { Hass } from "@vtherm/dashboard-sdk";

import { useServerForms } from "../native/schemas.ts";

/** The answer of `vtherm_dashboard/get_config_schemas`. */
export interface ConfigSchemasResponse {
  /** The description of the forms, with the structure of the one built into the frontend. */
  readonly schemas: unknown;
}

/** The reads done or in progress, by connection: a read that succeeded is not done again on the same connection. */
const reads = new WeakMap<object, Promise<boolean>>();

/**
 * Read the forms of the backend, unless they were already read on this connection, and use them in the native tabs.
 *
 * A failure, `unknown_command` of an older backend included, keeps the forms built into the frontend without any message, and is not
 * kept: the next call tries again.
 *
 * @param hass - The state of Home Assistant. Its `connection`, when Home Assistant gives it, says which connection the forms belong to.
 * @returns Whether the forms of the backend are used.
 */
export function loadServerForms(hass: Pick<Hass, "callWS">): Promise<boolean> {
  const key = (hass as { readonly connection?: unknown }).connection;
  const connection = typeof key === "object" && key !== null ? key : hass;
  const known = reads.get(connection);
  if (known !== undefined) {
    return known;
  }
  const read = hass.callWS<ConfigSchemasResponse>({ type: "vtherm_dashboard/get_config_schemas" }).then(
    (response) => {
      useServerForms(response?.schemas);
      return true;
    },
    () => {
      reads.delete(connection);
      return false;
    },
  );
  reads.set(connection, read);
  return read;
}
