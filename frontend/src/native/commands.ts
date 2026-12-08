/**
 * The commands that Versatile Thermostat sends to an underlying, and the services of the central boiler, as the configuration stores
 * them: `service_name[/attribute[:value]]`, and `entity_id/domain.service_name[/attribute:value]` for the boiler.
 *
 * The native tabs show them as an action, an attribute and a value. These functions read a stored text into its parts and write the
 * parts back, without changing a text that they cannot read.
 */

/** A command: the service, and the attribute with its value, as typed (`option:comfort`). */
export interface Command {
  /** The name of the service, without its domain, for example `select_option`. */
  readonly service: string;
  /** The attribute and its value, for example `option:comfort`, or an empty text. */
  readonly attribute: string;
}

/** The format of a command, as Versatile Thermostat checks it. */
const COMMAND = /^(?<service>[^\s/]+)(?:\/(?<attribute>[^\s:]+(?::[^\s]+)?))?$/;

/**
 * Read a stored command.
 *
 * @returns Its parts, or `undefined` when the text does not have the expected format and must be shown as it is.
 */
export function parseCommand(text: string): Command | undefined {
  const match = COMMAND.exec(text);
  return match === null ? undefined : { service: match.groups?.["service"] ?? "", attribute: match.groups?.["attribute"] ?? "" };
}

/** Write a command. Without a service, there is no command: an empty text. */
export function formatCommand(command: Command): string {
  const service = command.service.trim();
  const attribute = command.attribute.trim();
  return service === "" ? "" : attribute === "" ? service : `${service}/${attribute}`;
}

/**
 * The commands of each underlying, in the order of the underlyings: a missing command is an empty text, so that each command stays
 * in front of its entity.
 *
 * @param commands - The stored commands.
 * @param count - The number of underlyings.
 */
export function commandsByUnderlying(commands: unknown, count: number): string[] {
  const list = Array.isArray(commands) ? commands.map((command) => String(command)) : [];
  return Array.from({ length: Math.max(count, list.length) }, (_, index) => list[index] ?? "");
}

/**
 * The value stored for the commands: no command at all is an empty list, as Versatile Thermostat expects when the underlyings use
 * their default commands; otherwise one command for each underlying, which the server checks.
 */
export function storedCommands(commands: readonly string[]): string[] {
  return commands.every((command) => command.trim() === "") ? [] : [...commands];
}

/**
 * A command split into the parts that the native tabs show: the action, the attribute and its value. Each part is an empty text when
 * it is not set.
 */
export interface CommandParts {
  /** The name of the action, without its domain, for example `select_option`. */
  readonly action: string;
  /** The attribute, for example `option`. */
  readonly attribute: string;
  /** The value of the attribute, for example `comfort`. */
  readonly value: string;
}

/**
 * The parts of a command. The value may contain a space, so that a value picked in a list of the device is shown in its control
 * even though Versatile Thermostat refuses it (see `valueHasSpace`).
 */
const COMMAND_PARTS = /^(?<action>[^\s/]+)(?:\/(?<attribute>[^\s/:]+)(?::(?<value>.+))?)?$/;

/** No command at all. */
export const NO_COMMAND: CommandParts = { action: "", attribute: "", value: "" };

/**
 * Split a stored command into its action, its attribute and its value.
 *
 * @returns The parts, `NO_COMMAND` for an empty text, or `undefined` when the text cannot be read and must be shown as it is.
 */
export function splitCommand(text: string): CommandParts | undefined {
  if (text.trim() === "") {
    return NO_COMMAND;
  }
  const match = COMMAND_PARTS.exec(text);
  return match === null ? undefined : { action: match.groups?.["action"] ?? "", attribute: match.groups?.["attribute"] ?? "", value: match.groups?.["value"] ?? "" };
}

/**
 * Join the parts of a command in the format of Versatile Thermostat: `action`, `action/attribute` or `action/attribute:value`. Without
 * an action there is no command, and without an attribute there is no value.
 */
export function joinCommand(parts: CommandParts): string {
  if (parts.action === "") {
    return "";
  }
  if (parts.attribute === "") {
    return parts.action;
  }
  return parts.value === "" ? `${parts.action}/${parts.attribute}` : `${parts.action}/${parts.attribute}:${parts.value}`;
}

/** An attribute typed by the user, without the characters that would make the command unreadable: spaces, `/` and `:`. */
export const cleanAttribute = (text: string): string => text.replace(/[\s/:]/g, "");

/** A value typed by the user, without spaces, which Versatile Thermostat does not accept in a value. */
export const cleanValue = (text: string): string => text.replace(/\s/g, "");

/** Whether the value of a command has a space, which the format of Versatile Thermostat does not accept. */
export const valueHasSpace = (parts: CommandParts): boolean => /\s/.test(parts.value);

/** A service of the central boiler split into its parts: the entity, the domain of the action, and the parts of the command. */
export interface BoilerServiceParts extends CommandParts {
  /** The entity, for example `switch.boiler`. */
  readonly entity: string;
  /** The domain of the action, usually the domain of the entity, for example `switch` (or `homeassistant`). */
  readonly domain: string;
}

/** No service of the boiler at all. */
export const NO_BOILER_SERVICE: BoilerServiceParts = { entity: "", domain: "", ...NO_COMMAND };

/**
 * The format of a service of the boiler, as Versatile Thermostat checks it (`check_and_extract_service_configuration`): the domain is
 * required in the action, an attribute needs a value, and a value cannot contain `/` or `:`. An attribute without a value is read, so
 * that the native tabs can show it with an error.
 */
const BOILER_SERVICE_PARTS = /^(?<entity>[^\s/.]+\.[^\s/.]+)\/(?<domain>[^\s/.]+)\.(?<action>[^\s/.]+)(?:\/(?<attribute>[^\s/:]+)(?::(?<value>[^/:]*))?)?$/;

/** Whether a text holds a template of Home Assistant, as Versatile Thermostat detects it. */
const hasTemplate = (text: string): boolean => /\{\{|\{%|\{#/.test(text);

/**
 * Split a stored service of the boiler into its entity, the domain of its action and the parts of its command.
 *
 * @returns The parts, `NO_BOILER_SERVICE` for an empty text, or `undefined` when the text cannot be read, or holds a template, and
 * must be shown as it is.
 */
export function splitBoilerService(text: string): BoilerServiceParts | undefined {
  if (text.trim() === "") {
    return NO_BOILER_SERVICE;
  }
  const match = hasTemplate(text) ? null : BOILER_SERVICE_PARTS.exec(text);
  if (match === null) {
    return undefined;
  }
  const group = (name: string) => match.groups?.[name] ?? "";
  return { entity: group("entity"), domain: group("domain"), action: group("action"), attribute: group("attribute"), value: group("value").trim() };
}

/** Join the parts of a service of the boiler: `entity_id/domain.action[/attribute[:value]]`. Without an entity or an action, there is none. */
export function joinBoilerService(parts: BoilerServiceParts): string {
  const command = joinCommand(parts);
  return parts.entity === "" || parts.domain === "" || command === "" ? "" : `${parts.entity}/${parts.domain}.${command}`;
}

/** Whether a service of the boiler has an attribute without a value, which Versatile Thermostat refuses. */
export const missesValue = (parts: CommandParts): boolean => parts.attribute !== "" && parts.value === "";

/** A value of a service of the boiler typed by the user, without the characters that would make it unreadable: spaces, `/` and `:`. */
export const cleanBoilerValue = (text: string): string => text.replace(/[\s/:]/g, "");

/** How the native tabs draw the value of a predefined attribute. */
export type PredefinedValueKind = "state" | "temperature";

/** The attribute that the dashboard sets itself for a common action, and how its value is chosen. */
export interface PredefinedAttribute {
  /** The attribute of the action, for example `hvac_mode`. */
  readonly attribute: string;
  /** `state`: one of the states of the device (or of `stateAttribute`); `temperature`: a number within the limits of the device. */
  readonly kind: PredefinedValueKind;
  /** The attribute of the device that lists the values, for a value that is not the state of the device itself. */
  readonly stateAttribute?: string;
  /**
   * Whether the value is a state of the device. Versatile Thermostat compares the state of the device with the value of the on and off
   * commands to know whether the device is on: it cannot when the value is not a state.
   */
  readonly isState: boolean;
}

/** The common actions, by `domain.action`, whose attribute the dashboard sets itself. */
export const PREDEFINED_ATTRIBUTES: Readonly<Record<string, PredefinedAttribute>> = {
  "climate.set_hvac_mode": { attribute: "hvac_mode", kind: "state", isState: true },
  "climate.set_preset_mode": { attribute: "preset_mode", kind: "state", stateAttribute: "preset_mode", isState: false },
  "climate.set_temperature": { attribute: "temperature", kind: "temperature", isState: false },
  "select.select_option": { attribute: "option", kind: "state", isState: true },
  "input_select.select_option": { attribute: "option", kind: "state", isState: true },
};

/** The predefined attribute of an action of a domain, if the action is a common one. */
export const predefinedAttribute = (domain: string, action: string): PredefinedAttribute | undefined => PREDEFINED_ATTRIBUTES[`${domain}.${action}`];

/**
 * The predefined attribute that a command uses: its action is a common one, and its attribute is the predefined one or not set yet.
 * A common action with another attribute uses the free fields, so that nothing is lost.
 */
export function usedPredefinedAttribute(domain: string, parts: CommandParts): PredefinedAttribute | undefined {
  const predefined = predefinedAttribute(domain, parts.action);
  return predefined !== undefined && (parts.attribute === "" || parts.attribute === predefined.attribute) ? predefined : undefined;
}

/** The domains whose entities have default commands (on and off): their commands are optional. */
export const DEFAULT_COMMAND_DOMAINS: readonly string[] = ["switch", "input_boolean"];

/** Whether an underlying needs its own commands, because it is not a switch. */
export const needsCommands = (entityId: string): boolean => !DEFAULT_COMMAND_DOMAINS.includes(entityId.split(".")[0] ?? "");
