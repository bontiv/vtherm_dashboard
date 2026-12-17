/**
 * The forms of the config flow of Versatile Thermostat, as `custom_components/vtherm_dashboard/vtherm-config-schemas.json` describes them.
 *
 * The description is written from the real forms and checked by `tests/test_schema_drift.py`, so the native tabs show the fields
 * that Versatile Thermostat expects, with its defaults and its limits. The copy built into the frontend is the starting point. The
 * backend gives the same description adjusted to the installation (`vtherm_dashboard/get_config_schemas`), for example with the
 * proportional algorithms that thermostat plugins registered: `useServerForms` takes its values, for the forms and fields that the
 * built-in copy knows.
 */

import description from "../../../custom_components/vtherm_dashboard/vtherm-config-schemas.json" with { type: "json" };

/** A field of a form. */
export interface FieldSpec {
  /** The key of the value in the configuration. */
  readonly key: string;
  /** Whether the form refuses to go on without a value. */
  readonly required: boolean;
  /** The value that the form gives when the user gives none. */
  readonly default: unknown;
  /** What the field holds. */
  readonly kind: "boolean" | "number" | "integer" | "string" | "text" | "entity" | "select" | "template";
  readonly min?: number | null;
  readonly max?: number | null;
  readonly step?: number | "any";
  /** The values that a `select` accepts. */
  readonly options?: readonly string[];
  /** The key of the translations of the options of a `select`. */
  readonly translation_key?: string;
  /** The domains that an `entity` accepts. */
  readonly domain?: string | readonly string[];
  /** Whether an `entity` or a `text` holds a list. */
  readonly multiple?: boolean;
  /** Whether a `text` has several lines. */
  readonly multiline?: boolean;
  /** The classes of devices that an `entity` accepts, for its domains that have one. Written by hand, see `tests/test_schema_drift.py`. */
  readonly device_classes?: readonly string[];
  /** The unit of a delay stored as a number, `min` or `s`. Written by hand, see `tests/test_schema_drift.py`. */
  readonly unit?: string;
  /** The unit that the form of Versatile Thermostat gives to a number. */
  readonly unit_of_measurement?: string;
}

/** The names of the forms. */
export type SchemaName = keyof typeof description;

/** The forms, by name. */
type Forms = Readonly<Record<SchemaName, readonly FieldSpec[]>>;

/** The forms built into the frontend. */
const embedded = description as unknown as Forms;

/** The forms that the tabs show: the built-in ones, then the ones of the backend once they arrived. */
let forms: Forms = embedded;

/** What wants to know that the forms changed. */
const listeners = new Set<() => void>();

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The fields that a form only shows as a heading, without a value: Versatile Thermostat uses them as labels. */
const LABEL_ONLY_FIELDS = new Set(["on_command_text", "off_command_text"]);

/**
 * Return the fields of a form that hold a value.
 *
 * @param name - The name of the form, for example `STEP_CENTRAL_TPI_DATA_SCHEMA`.
 */
export function fieldsOf(name: SchemaName): readonly FieldSpec[] {
  return forms[name].filter((field) => !LABEL_ONLY_FIELDS.has(field.key));
}

/** Every form, by name. */
export function allForms(): Readonly<Record<SchemaName, readonly FieldSpec[]>> {
  return forms;
}

/**
 * Use the forms that the backend gives, adjusted to the installation, then tell the listeners.
 *
 * Only the forms and the fields of the built-in copy are kept, in its order: a form or a field that it does not know is ignored, since
 * no tab was written for it. A field takes the attributes that the backend gives and keeps the others of the built-in copy, such as the
 * keys written by hand. A form that the backend does not give keeps its built-in fields.
 *
 * @param server - The `schemas` of the answer of `vtherm_dashboard/get_config_schemas`.
 */
export function useServerForms(server: unknown): void {
  const received = isRecord(server) ? server : {};
  forms = Object.fromEntries(
    Object.entries(embedded).map(([name, fields]) => {
      const serverFields = received[name];
      const byKey = new Map((Array.isArray(serverFields) ? serverFields : []).filter(isRecord).map((field) => [field["key"], field]));
      return [name, fields.map((field) => ({ ...field, ...byKey.get(field.key), key: field.key }) as FieldSpec)];
    }),
  ) as unknown as Forms;
  notify();
}

/** Go back to the forms built into the frontend, then tell the listeners. */
export function useEmbeddedForms(): void {
  forms = embedded;
  notify();
}

/**
 * Be told when the forms change, for example to draw a tab again once the forms of the backend arrived.
 *
 * @param listener - Called after each change.
 * @returns A function that stops telling the listener.
 */
export function onFormsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  for (const listener of [...listeners]) {
    listener();
  }
}
