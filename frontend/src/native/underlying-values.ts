/**
 * The settings that Versatile Thermostat stores as one value per underlying device: the valves of a thermostat over a climate that
 * regulates with valves, the openings of the valves, and the entities that synchronize the temperature of the devices.
 *
 * Versatile Thermostat keeps them as lists aligned on the underlyings: entity lists in the order of the underlyings, and the openings as
 * integers separated by commas (`"20,25,30"`). The native tabs show one card per underlying instead. These functions read a stored value
 * into one value per card and write the cards back, without changing a value that they cannot read.
 */

import type { FlowTab, Values } from "./tab-definitions.ts";

/** How a per-device value is entered: an entity, or an opening of a valve in % (an integer). */
export type PerDeviceKind = "entity" | "opening";

/**
 * Which cards must have the value: every card (`required`), every card or none (`all_or_none`), or any card (`optional`). An empty
 * opening takes the default of Versatile Thermostat.
 */
export type PerDeviceRule = "required" | "all_or_none" | "optional";

/** The default of Versatile Thermostat for an empty opening: 0 for the minimum, the maximum of the valve for the maximum. */
export type OpeningDefault = "min" | "max";

/** A value of a card. */
export interface PerDeviceKey {
  /** The key of Versatile Thermostat, which holds the values of every device. */
  readonly key: string;
  /** How the value is entered. */
  readonly kind: PerDeviceKind;
  /** Which cards must have it. */
  readonly rule: PerDeviceRule;
  /** For an opening: the default of an empty card. */
  readonly openingDefault?: OpeningDefault;
}

/** The values of a tab that are shown in one card per underlying device. */
export interface PerDeviceGroup {
  /** The step of the flow that holds the values. */
  readonly tab: FlowTab;
  /** Whether the tab shows the cards for these values. */
  readonly applies: (values: Values) => boolean;
  /** The values of each card, in the order of the card. */
  readonly keys: readonly PerDeviceKey[];
}

const MIN_OPENING: PerDeviceKey = { key: "min_opening_degrees", kind: "opening", rule: "optional", openingDefault: "min" };
const MAX_OPENING: PerDeviceKey = { key: "max_opening_degrees", kind: "opening", rule: "optional", openingDefault: "max" };

/** The tabs that show values per underlying device, and these values. */
export const PER_DEVICE_GROUPS: readonly PerDeviceGroup[] = [
  {
    tab: "valve_regulation",
    applies: () => true,
    keys: [
      { key: "opening_degree_entity_ids", kind: "entity", rule: "required" },
      { key: "closing_degree_entity_ids", kind: "entity", rule: "all_or_none" },
      MIN_OPENING,
      MAX_OPENING,
    ],
  },
  { tab: "type", applies: (values) => values["thermostat_type"] === "thermostat_over_valve", keys: [MIN_OPENING, MAX_OPENING] },
  { tab: "sync_device_internal_temp", applies: () => true, keys: [{ key: "sync_entity_ids", kind: "entity", rule: "required" }] },
];

/**
 * The group of values per device of a tab, for these values.
 *
 * @param tab - The step of the flow of the tab.
 * @param values - The values of the configuration, draft included.
 */
export function perDeviceGroupOf(tab: string, values: Values): PerDeviceGroup | undefined {
  return PER_DEVICE_GROUPS.find((group) => group.tab === tab && group.applies(values));
}

/** The keys of the values per device that a tab shows in its cards, for these values. */
export function perDeviceKeysOf(tab: string, values: Values): ReadonlySet<string> {
  return new Set(perDeviceGroupOf(tab, values)?.keys.map((entry) => entry.key) ?? []);
}

/** The underlying devices of a configuration, in their order. */
export function underlyingsOf(values: Values): string[] {
  const list = values["underlying_entity_ids"];
  return Array.isArray(list) ? list.map(String).filter((entity) => entity !== "") : [];
}

/**
 * The entity of each card, in the order of the underlyings: `null` for a card without entity. A stored list longer than the
 * underlyings gives extra cards, so that no stored entity is hidden.
 *
 * @param value - The stored list.
 * @param count - The number of underlyings.
 */
export function entitiesByUnderlying(value: unknown, count: number): (string | null)[] {
  const list = Array.isArray(value) ? value : [];
  return Array.from({ length: Math.max(count, list.length) }, (_, index) => {
    const item = list[index];
    return item === undefined || item === null || String(item).trim() === "" ? null : String(item).trim();
  });
}

/**
 * The list stored for the entities of the cards: no entity at all is an empty list, as Versatile Thermostat expects for the optional
 * closing entities; otherwise the entity of each card, `null` for a card without one, so that each entity stays at the position of its
 * device and the save refuses the hole. The empty extra cards, after the underlyings, are dropped.
 *
 * @param entities - The entity of each card.
 * @param count - The number of underlyings.
 */
export function storedEntities(entities: readonly (string | null)[], count: number): (string | null)[] {
  if (entities.every((entity) => entity === null)) {
    return [];
  }
  const kept = [...entities];
  while (kept.length > count && kept.at(-1) === null) {
    kept.pop();
  }
  return kept;
}

/** An opening as Versatile Thermostat reads it: `int(x.strip())` of a positive integer. */
const OPENING = /^\d+$/;

/**
 * The opening of each card, in the order of the underlyings: `undefined` for a card without value. A stored text longer than the
 * underlyings gives extra cards.
 *
 * @param value - The stored text, such as `"20,25,30"`.
 * @param count - The number of underlyings.
 * @returns The openings, or `undefined` when the text cannot be read (a decimal, a word, an empty item) and must be shown as it is.
 */
export function degreesByUnderlying(value: unknown, count: number): (number | undefined)[] | undefined {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
    return Array.from({ length: count }, () => undefined);
  }
  const items = typeof value === "number" ? [String(value)] : typeof value === "string" ? value.split(",").map((item) => item.trim()) : undefined;
  if (items === undefined || !items.every((item) => OPENING.test(item))) {
    return undefined;
  }
  return Array.from({ length: Math.max(count, items.length) }, (_, index) => {
    const item = items[index];
    return item === undefined ? undefined : Number(item);
  });
}

/**
 * The text stored for the openings of the cards: the integers separated by commas, without the empty cards at the end, which take the
 * default of Versatile Thermostat. An empty card between filled ones gets its default, since Versatile Thermostat refuses an empty item.
 * No value at all is an empty text.
 *
 * @param openings - The opening of each card.
 * @param defaults - The default of each card: 0 for a minimum, the maximum of the valve for a maximum.
 */
export function storedDegrees(openings: readonly (number | undefined)[], defaults: readonly number[]): string {
  let last = openings.length - 1;
  while (last >= 0 && openings[last] === undefined) {
    last -= 1;
  }
  return openings
    .slice(0, last + 1)
    .map((opening, index) => String(Math.round(opening ?? defaults[index] ?? 0)))
    .join(",");
}

/**
 * The values that the cards of a tab miss: one per card without its required entity, and one per card without an entity that every card
 * or none must have, when some cards have it.
 *
 * @param group - The values per device of the tab.
 * @param values - The values of the configuration, draft included.
 */
export function missingPerDevice(group: PerDeviceGroup, values: Values): number {
  const count = underlyingsOf(values).length;
  let missing = 0;
  for (const entry of group.keys.filter((candidate) => candidate.kind === "entity")) {
    const entities = entitiesByUnderlying(values[entry.key], count).slice(0, count);
    const empty = entities.filter((entity) => entity === null).length;
    if (entry.rule === "required" || (entry.rule === "all_or_none" && empty < entities.length)) {
      missing += empty;
    }
  }
  return missing;
}

/**
 * Whether the entities of a value that every card or none must have are set on some cards only.
 *
 * @param value - The stored list.
 * @param count - The number of underlyings.
 */
export function isPartlySet(value: unknown, count: number): boolean {
  const entities = entitiesByUnderlying(value, count).slice(0, count);
  const set = entities.filter((entity) => entity !== null).length;
  return set > 0 && set < entities.length;
}
