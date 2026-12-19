import { LitElement, css, html, unsafeCSS } from "lit";
import type { TemplateResult } from "lit";

import { NEW_THERMOSTAT, buildPath } from "../router.ts";
import { CORE_TOP_TABS } from "@vtherm/dashboard-sdk";
import type { Hass } from "@vtherm/dashboard-sdk";
import type { ThermostatInfo } from "../navigation.ts";
import { t } from "../shell-translations.ts";
import { thermostatAlertsOf } from "../thermostat-alerts.ts";
import type { ThermostatAlertCode, ThermostatAlertSummary } from "../thermostat-alerts.ts";
import { groupByArea, groupByFloor, hasFloor, hasNoArea } from "../thermostat-areas.ts";
import type { AreaGroup, FloorGroup, HassAreas } from "../thermostat-areas.ts";
import { followLink } from "./events.ts";
import { defineElement } from "./define.ts";
import { narrowStyles } from "./narrow-styles.ts";
import { isDefined, renderAlert } from "./ha.ts";
import { renderIcon } from "./icon.ts";
import { FOCUS_OUTLINE, SURFACE_BACKGROUND, SURFACE_BORDER, SURFACE_RADIUS } from "./surface-styles.ts";

const HOLM_FX_URL = "/vtherm_dashboard_static/holm-fx-card.js?v=1.4.0";
let holmFxLoading: Promise<void> | undefined;

/** Load the locally served HOLM FX custom element once. */
function ensureHolmFx(): Promise<void> {
  if (customElements.get("holm-fx-card") !== undefined) {
    return Promise.resolve();
  }
  if (holmFxLoading === undefined) {
    holmFxLoading = import(/* @vite-ignore */ HOLM_FX_URL).then(() => undefined).catch((error: unknown) => {
      holmFxLoading = undefined;
      throw error;
    });
  }
  return holmFxLoading;
}

/** How the list orders the thermostats: grouped by floor or by area of Home Assistant, or by name. */
export type Grouping = "floor" | "area" | "name";

/** The key of the browser storage that keeps the grouping chosen by the user. */
export const GROUPING_STORAGE_KEY = "vtherm_dashboard.thermostat_list.grouping";

/** The icon of an area that has none, as in Home Assistant. */
const AREA_ICON = "mdi:texture-box";

/** The icon of the group of the thermostats without area. */
const NO_AREA_ICON = "mdi:home-outline";

/** The icon of the group of the thermostats whose area is on no floor. */
const NO_FLOOR_ICON = "mdi:layers-off-outline";

/** The translated label of each choice of the order. */
const GROUPING_LABELS = {
  floor: "shell.thermostats.grouping.floor",
  area: "shell.thermostats.grouping.area",
  name: "shell.thermostats.grouping.name",
} as const satisfies Record<Grouping, string>;

/** The translated label of each canonical alert shown on a thermostat tile. */
const ALERT_LABELS = {
  safety_detected: "shell.thermostats.alert.safety_detected",
  heating_failure: "shell.thermostats.alert.heating_failure",
  cooling_failure: "shell.thermostats.alert.cooling_failure",
  underlying_unavailable: "shell.thermostats.alert.underlying_unavailable",
  overpowering_detected: "shell.thermostats.alert.overpowering_detected",
  not_ready: "shell.thermostats.alert.not_ready",
  inhibition: "shell.thermostats.alert.inhibition",
} as const satisfies Record<ThermostatAlertCode, string>;

/** A tile of the list: a thermostat, with the room it is in when the list shows it on the tile. */
interface TileItem {
  readonly thermostat: ThermostatInfo;
  readonly room?: { readonly name: string; readonly icon: string | undefined } | undefined;
}

const plainTiles = (thermostats: readonly ThermostatInfo[]): TileItem[] => thermostats.map((thermostat) => ({ thermostat }));

/** The icon of each type of thermostat, on its tile. */
const TYPE_ICONS: Readonly<Record<ThermostatInfo["type"], string>> = {
  over_switch: "mdi:toggle-switch-variant",
  over_climate: "mdi:thermostat",
  over_valve: "mdi:valve",
};

/** The actions of a climate entity that a tile names, and the presets of Versatile Thermostat that it translates. */
const ACTIONS = ["heating", "cooling", "idle", "off"] as const;
const PRESETS = ["none", "frost", "eco", "comfort", "boost", "activity", "safety", "power"] as const;

/**
 * What a tile carries on its two visual channels: the mode on the top border, the action in the background. The color only reinforces
 * the state; the action text and the alert icon stay in the tile.
 */
export type ModeVisual = "heat" | "cool" | "active" | "off";
export type ActionVisual = "heating" | "cooling" | "neutral" | "off";

/** What a tile shows of the climate entity of a thermostat. */
export interface TileState {
  readonly current: number | undefined;
  readonly target: number | undefined;
  /** `heating`, `cooling`, `idle` or `off`. */
  readonly action: (typeof ACTIONS)[number] | undefined;
  /** The active HVAC effect, derived separately from the human-readable action. */
  readonly animation: "heating" | "cooling" | "fan" | undefined;
  readonly preset: string | undefined;
  /** The mode of the climate entity, such as `heat`, `cool` or `off`. */
  readonly mode: string | undefined;
  /** The top border of the tile: the `hvac_mode`, folded into the four colors of the border. */
  readonly modeVisual: ModeVisual;
  /** The background of the tile: the `hvac_action`, folded into its tint. */
  readonly actionVisual: ActionVisual;
  /** Active alerts of the thermostat, or undefined when none is active. */
  readonly alerts: ThermostatAlertSummary | undefined;
}

/** The states of Home Assistant, as far as a tile reads them. */
type States = Readonly<Record<string, { readonly state: string; readonly attributes: Readonly<Record<string, unknown>> }>>;

const numberOf = (value: unknown): number | undefined => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

/**
 * Fold the mode of a climate entity into the color of the top border of its tile.
 *
 * `heat` is orange, `cool` is blue, `off` is grey, and every other active mode (`auto`, `heat_cool`, `dry`, `fan_only`) is green.
 *
 * @param mode - The state of the climate entity, such as `heat`, `cool` or `off`.
 */
function modeVisual(mode: string): ModeVisual {
  if (mode === "heat") {
    return "heat";
  }
  if (mode === "cool") {
    return "cool";
  }
  return mode === "off" ? "off" : "active";
}

/**
 * Fold the action of a climate entity into the tint of the background of its tile.
 *
 * The heating and the cooling actions tint the card. Every other action leaves the plain card, so that a thermostat set to heat but
 * which has reached its setpoint keeps an orange border on a neutral background.
 *
 * @param mode - The state of the climate entity, such as `heat`, `cool` or `off`.
 * @param action - The `hvac_action` attribute, such as `heating`, `cooling` or `idle`.
 */
function actionVisual(mode: string, action: unknown): ActionVisual {
  if (mode === "off") {
    return "off";
  }
  if (action === "heating" || action === "preheating") {
    return "heating";
  }
  if (action === "cooling") {
    return "cooling";
  }
  return "neutral";
}

/** Map live HVAC actions to the restrained background effects. */
function animationVisual(mode: string, action: unknown): "heating" | "cooling" | "fan" | undefined {
  if (mode === "off") {
    return undefined;
  }
  if (action === "heating" || action === "preheating") {
    return "heating";
  }
  if (action === "cooling") {
    return "cooling";
  }
  if (action === "fan" || action === "fan_only") {
    return "fan";
  }
  return undefined;
}

/**
 * Read the state of the climate entity of a thermostat for its tile, or undefined when the entity is unavailable or unknown.
 *
 * @param states - The states of Home Assistant.
 * @param entityId - The climate entity of the thermostat.
 */
export function tileState(states: States | undefined, entityId: string | null | undefined): TileState | undefined {
  const entity = entityId === null || entityId === undefined ? undefined : states?.[entityId];
  if (entity === undefined || entity.state === "unavailable" || entity.state === "unknown") {
    return undefined;
  }
  const attributes = entity.attributes;
  const reported = attributes["hvac_action"];
  // An entity that is off is off, whatever its last action.
  const action = entity.state === "off" ? "off" : ACTIONS.find((candidate) => candidate === reported);
  const preset = typeof attributes["preset_mode"] === "string" && attributes["preset_mode"] !== "" ? attributes["preset_mode"] : undefined;
  return {
    current: numberOf(attributes["current_temperature"]),
    target: numberOf(attributes["temperature"]),
    action,
    animation: animationVisual(entity.state, reported),
    preset,
    mode: entity.state,
    modeVisual: modeVisual(entity.state),
    actionVisual: actionVisual(entity.state, reported),
    alerts: thermostatAlertsOf(entity),
  };
}

/**
 * The grouping kept in the browser, or the grouping by floor when there is none, when it is unknown or when the browser refuses the
 * storage. A choice by area or by name saved before the grouping by floor existed is kept.
 */
function readGrouping(): Grouping {
  try {
    const stored = window.localStorage.getItem(GROUPING_STORAGE_KEY);
    return stored === "area" || stored === "name" ? stored : "floor";
  } catch {
    // fallback: a private window can refuse the storage; the list is then grouped by floor.
    return "floor";
  }
}

function keepGrouping(grouping: Grouping): void {
  try {
    window.localStorage.setItem(GROUPING_STORAGE_KEY, grouping);
  } catch {
    // fallback: the choice lasts as long as the page when the browser refuses the storage.
  }
}

/**
 * The list of the thermostats, shown in full width in the Thermostats tab, with a message when there is none.
 *
 * By default the thermostats are grouped by floor of Home Assistant, from the top floor down, and ordered by room inside a floor; the
 * user can group them by area instead, or order them by name. The thermostats without area come at the end. The names of the floors
 * and of the areas come from `hass`, so they change live.
 */
export class VThermThermostatList extends LitElement {
  static override properties = {
    language: { type: String },
    thermostats: { attribute: false },
    hass: { attribute: false },
    grouping: { state: true },
    hvacAnimations: { type: Boolean },
  };

  static override styles = [
    narrowStyles,
    css`
    :host {
      display: block;
      padding: 16px;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 16px;
      margin-bottom: 8px;
    }
    .toolbar p {
      margin: 0;
    }
    .grouping {
      display: inline-flex;
      gap: 4px;
    }
    /* fallback: the buttons of the choice when ha-button is not defined. */
    .grouping button {
      padding: 6px 12px;
      font: inherit;
      color: var(--primary-color);
      background: none;
      border: 1px solid var(--divider-color);
      border-radius: ${unsafeCSS(SURFACE_RADIUS)};
      cursor: pointer;
    }
    .grouping button:focus-visible {
      outline: ${unsafeCSS(FOCUS_OUTLINE)};
      outline-offset: 2px;
    }
    .grouping button[aria-checked="true"] {
      color: var(--text-primary-color);
      background-color: var(--primary-color);
      border-color: var(--primary-color);
    }
    section + section {
      margin-top: 16px;
    }
    h3 {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      margin: 16px 0 8px;
      font-size: 16px;
      font-weight: 500;
    }
    h3 ha-icon {
      color: var(--secondary-text-color);
    }
    h3 .floor {
      font-size: 14px;
      font-weight: 400;
      color: var(--secondary-text-color);
    }
    ul.tiles {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
      gap: 16px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* The link keeps the address of the thermostat; the card of Home Assistant inside it is the tile. */
    a.tile {
      display: block;
      height: 100%;
      color: var(--primary-text-color);
      text-decoration: none;
      border-radius: ${unsafeCSS(SURFACE_RADIUS)};
    }
    a.tile:focus-visible {
      outline: ${unsafeCSS(FOCUS_OUTLINE)};
      outline-offset: 2px;
    }
    .tile-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      height: 100%;
      box-sizing: border-box;
      padding: 16px;
      position: relative;
      overflow: hidden;
      isolation: isolate;
      transition: border-color 0.15s ease;
      border-top-width: 3px;
      border-top-style: solid;
      border-top-color: var(--vtherm-mode-off);
    }
    .tile-card > * {
      position: relative;
      z-index: 1;
    }
    .tile-card > holm-fx-card {
      position: absolute;
      z-index: 0;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .tile-card.hvac-animation-heating::before,
      .tile-card.hvac-animation-cooling::before,
      .tile-card.hvac-animation-fan::before {
        animation: none;
      }
    }
    a.tile:hover .tile-card {
      /* The left, right and bottom borders take the accent of the hover. The top border keeps the color of the mode, which stays
         readable while the pointer is over the tile. */
      border-left-color: var(--primary-color);
      border-right-color: var(--primary-color);
      border-bottom-color: var(--primary-color);
    }
    /* fallback: the card of a tile when ha-card is not defined. */
    div.tile-card {
      background-color: ${unsafeCSS(SURFACE_BACKGROUND)};
      border-radius: ${unsafeCSS(SURFACE_RADIUS)};
      border: ${unsafeCSS(SURFACE_BORDER)};
      /* The shorthand above resets every side: the top border of the mode is restored here, so the fallback draws it too. */
      border-top: 3px solid var(--vtherm-mode-off);
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .head ha-icon {
      flex: 0 0 auto;
      color: var(--secondary-text-color);
    }
    .name {
      min-width: 0;
      font-size: 16px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    .type,
    .preset,
    .unavailable,
    .room {
      font-size: 0.875rem;
      color: var(--secondary-text-color);
    }
    /* The room of the thermostat, on its tile in the list by floor: a small icon and the name, which wraps on a phone. */
    .room {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .room ha-icon {
      flex: 0 0 auto;
      --mdc-icon-size: 16px;
    }
    .unavailable {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .temperatures {
      font-size: 20px;
      font-weight: 500;
    }
    /* The action text keeps the theme text color, which is readable on the tinted card in both themes; the dot carries the
       state color. */
    .action {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--primary-text-color);
    }
    .dot {
      flex: 0 0 auto;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background-color: var(--vtherm-off-ink);
    }
    .dot.heating {
      background-color: var(--vtherm-heating-ink);
    }
    .dot.cooling {
      background-color: var(--vtherm-cooling-ink);
    }
    .dot.idle {
      background-color: var(--vtherm-idle-ink);
    }
    .dot.off {
      background-color: var(--vtherm-off-ink);
    }
    .tile-card.mode-heat {
      border-top-color: var(--vtherm-mode-heat);
    }
    .tile-card.mode-cool {
      border-top-color: var(--vtherm-mode-cool);
    }
    .tile-card.mode-active {
      border-top-color: var(--vtherm-mode-active);
    }
    .tile-card.action-heating {
      background-color: var(--vtherm-heating-surface);
    }
    .tile-card.action-cooling {
      background-color: var(--vtherm-cooling-surface);
    }
    .tile-card.action-neutral,
    .tile-card.action-off {
      background-color: var(--vtherm-idle-surface);
    }
    /* A thermostat that is off is muted unless an alert is active; a thermostat without a readable state is drawn as unavailable. */
    .tile-card.action-off:not(.alert-error):not(.alert-warning) {
      opacity: 0.82;
    }
    .tile-card.alert-error,
    div.tile-card.alert-error {
      border: 2px solid var(--vtherm-alert-error-border);
      border-top: 3px solid var(--vtherm-alert-error-border);
    }
    .tile-card.alert-warning,
    div.tile-card.alert-warning {
      border: 2px solid var(--vtherm-alert-warning-border);
      border-top: 3px solid var(--vtherm-alert-warning-border);
    }
    a.tile:hover .tile-card.alert-error {
      border-color: var(--vtherm-alert-error-border);
    }
    a.tile:hover .tile-card.alert-warning {
      border-color: var(--vtherm-alert-warning-border);
    }
    ul.tile-alerts {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 4px 0 0;
      padding: 0;
      list-style: none;
    }
    li.tile-alert {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      max-width: 100%;
      box-sizing: border-box;
      padding: 2px 8px;
      font-size: 0.8125rem;
      font-weight: 500;
      border-radius: ${unsafeCSS(SURFACE_RADIUS)};
      overflow-wrap: anywhere;
    }
    li.tile-alert ha-icon {
      flex: 0 0 auto;
      --mdc-icon-size: 16px;
    }
    li.tile-alert.severity-error {
      color: var(--vtherm-alert-error-ink);
      background-color: var(--vtherm-alert-error-surface);
      border: 1px solid var(--vtherm-alert-error-border);
    }
    li.tile-alert.severity-warning {
      color: var(--vtherm-alert-warning-ink);
      background-color: var(--vtherm-alert-warning-surface);
      border: 1px solid var(--vtherm-alert-warning-border);
    }
    .tile-card.state-unavailable {
      border-style: dashed;
    }
    a.tile.new .tile-card {
      align-items: center;
      justify-content: center;
      color: var(--primary-color);
      border-style: dashed;
      /* The tile New thermostat has no mode: the whole border, top included, takes the dashed accent of the theme. */
      border-top: 3px dashed var(--primary-color);
    }
    .new-section {
      margin-top: 16px;
    }
    .empty {
      padding: 32px 16px;
      text-align: center;
      color: var(--secondary-text-color);
    }
  `,
  ];

  /** The thermostats. */
  declare thermostats: readonly ThermostatInfo[];

  /** The state of Home Assistant, whose registries give the names of the areas and of the floors. */
  declare hass: Hass | undefined;

  /** The language of the user. It only changes to make the component draw its texts again. */
  declare language: string;

  /** How the list orders the thermostats. */
  declare grouping: Grouping;

  /** Whether active HVAC action effects are enabled for thermostat tiles. */
  declare hvacAnimations: boolean;

  constructor() {
    super();
    this.language = "";
    this.thermostats = [];
    this.hass = undefined;
    this.grouping = readGrouping();
    this.hvacAnimations = true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void ensureHolmFx().then(() => this.requestUpdate()).catch(() => undefined);
  }

  protected override updated(): void {
    const cards = this.shadowRoot?.querySelectorAll<HTMLElement & { hass: Hass | undefined; setConfig?: (config: Record<string, unknown>) => void }>("holm-fx-card") ?? [];
    cards.forEach((card) => {
      if (typeof card.setConfig !== "function") {
        return;
      }
      card.hass = this.hass;
      const ambiance = card.dataset["ambiance"];
      const entity = card.dataset["entity"];
      if (ambiance === undefined || entity === undefined) {
        return;
      }
      const states = ambiance === "flammes" ? ["heating", "preheating"] : ambiance === "givre" ? ["cooling"] : ["fan", "fan_only"];
      card.setConfig({
        ambiance,
        height: "100%",
        entity,
        attribute: "hvac_action",
        state: states,
        inactive: "masque",
        background: "transparent",
        overlay: 0,
        opacity: 0.55,
        frame: false,
        max_fps: 15,
      });
    });
  }

  private choose(grouping: Grouping): void {
    this.grouping = grouping;
    keepGrouping(grouping);
  }

  /** The language of Home Assistant, for the alphabetical order. */
  private get locale(): string {
    return this.hass?.locale?.language ?? this.hass?.language ?? "";
  }

  /**
   * The choice of the order of the list: a group of buttons, the shown order filled.
   *
   * @param options - The orders offered: by floor only when an area of the thermostats is on a floor.
   * @param shown - The order that the list shows, which is the chosen one unless it is not offered.
   */
  private renderGrouping(options: readonly Grouping[], shown: Grouping): TemplateResult {
    return html`<div class="grouping" role="radiogroup" aria-label=${t("shell.thermostats.grouping")}>
      ${options.map((grouping) =>
        isDefined("ha-button")
          ? html`<ha-button
              role="radio"
              aria-checked=${grouping === shown ? "true" : "false"}
              appearance=${grouping === shown ? "filled" : "plain"}
              size="small"
              data-grouping=${grouping}
              @click=${() => this.choose(grouping)}
              >${t(GROUPING_LABELS[grouping])}</ha-button
            >`
          : // fallback: plain buttons, when ha-button is not defined.
            html`<button role="radio" aria-checked=${grouping === shown ? "true" : "false"} data-grouping=${grouping} @click=${() => this.choose(grouping)}>${t(GROUPING_LABELS[grouping])}</button>`,
      )}
    </div>`;
  }

  /** Write a temperature as Home Assistant does: the number in the language of the user, and the unit of the temperatures. */
  private temperature(value: number | undefined): string {
    if (value === undefined) {
      return "—";
    }
    const unit = this.hass?.config?.unit_system?.temperature ?? "°C";
    return `${new Intl.NumberFormat(this.locale === "" ? undefined : this.locale, { maximumFractionDigits: 1 }).format(value)} ${unit}`;
  }

  private renderState(state: TileState | undefined): TemplateResult {
    if (state === undefined) {
      return html`<div class="unavailable">${renderIcon("mdi:alert-circle-outline")}<span>${t("shell.thermostats.unavailable")}</span></div>`;
    }
    const known = state.preset !== undefined && (PRESETS as readonly string[]).includes(state.preset);
    const preset = state.preset === undefined ? undefined : known ? t(`shell.thermostats.preset.${state.preset as (typeof PRESETS)[number]}`) : state.preset;
    // The action always keeps its text: its dot and its color only reinforce it.
    return html`<div class="temperatures">${this.temperature(state.current)} → ${this.temperature(state.target)}</div>
      ${state.action === undefined
        ? undefined
        : html`<div class="action ${state.action}"><span class="dot ${state.action}" aria-hidden="true"></span>${t(`shell.thermostats.action.${state.action}`)}</div>`}
      ${preset === undefined ? undefined : html`<div class="preset">${preset}</div>`}
      ${state.alerts === undefined
        ? undefined
        : html`<ul class="tile-alerts" role="alert" aria-label=${t("shell.thermostats.alert.list")}>
            ${state.alerts.items.map(
              (alert) =>
                html`<li class="tile-alert severity-${alert.severity}" data-code=${alert.code}>${renderIcon(alert.icon)}<span>${t(ALERT_LABELS[alert.code])}</span></li>`,
            )}
          </ul>`}`;
  }

  /**
   * The card of a tile: `ha-card`, or a plain card when it is not defined. Its classes carry the mode on the top border, the action in
   * the background, and the highest active alert severity when an alert is present. An unavailable tile keeps its unavailable class.
   */
  private card(content: TemplateResult, state: TileState | undefined, climateEntityId: string | null | undefined): TemplateResult {
    const alertClass = state?.alerts === undefined ? "" : ` alert-${state.alerts.severity}`;
    const animationClass = "";
    const className = state === undefined ? "tile-card state-unavailable" : `tile-card mode-${state.modeVisual} action-${state.actionVisual}${alertClass}${animationClass}`;
    const ambiance = state?.animation === "heating" ? "flammes" : state?.animation === "cooling" ? "givre" : state?.animation === "fan" ? "vent" : undefined;
    const fx =
      this.hvacAnimations && state?.alerts === undefined && ambiance !== undefined && climateEntityId !== undefined
        ? html`<holm-fx-card class="holm-fx" data-ambiance=${ambiance} data-entity=${climateEntityId}></holm-fx-card>`
        : undefined;
    return isDefined("ha-card") ? html`<ha-card class=${className}>${fx}${content}</ha-card>` : html`<div class=${className}>${fx}${content}</div>`;
  }

  /**
   * A tile per thermostat: its type, the temperature of the room and the setpoint, the action and the preset, read live in `hass`, and
   * the room of the thermostat when the item carries it.
   */
  private renderTiles(items: readonly TileItem[], withNew: boolean): TemplateResult {
    const states = (this.hass as { states?: States } | undefined)?.states;
    const newPath = buildPath({ tab: CORE_TOP_TABS.thermostats, thermostat: NEW_THERMOSTAT, rest: [] });
    return html`<ul class="tiles">
      ${items.map(({ thermostat, room }) => {
        const path = buildPath({ tab: CORE_TOP_TABS.thermostats, thermostat: thermostat.id, rest: [] });
        const state = tileState(states, thermostat.climateEntityId);
        return html`<li>
          <a class="tile" href=${path} @click=${(event: MouseEvent) => followLink(this, event, path)}>
            ${this.card(
              html`<div class="head">${renderIcon(TYPE_ICONS[thermostat.type])}<span class="name">${thermostat.name}</span></div>
                ${room === undefined ? undefined : html`<div class="room">${renderIcon(room.icon ?? AREA_ICON)}<span>${room.name}</span></div>`}
                <div class="type">${t(`shell.thermostats.type.${thermostat.type}`)}</div>
                ${this.renderState(state)}`,
              state,
              thermostat.climateEntityId,
            )}
          </a>
        </li>`;
      })}
      ${withNew
        ? html`<li>
            <a class="tile new" href=${newPath} @click=${(event: MouseEvent) => followLink(this, event, newPath)}>${this.card(html`${renderIcon("mdi:plus")}<span>${t("shell.thermostats.new")}</span>`, undefined, undefined)}</a>
          </li>`
        : undefined}
    </ul>`;
  }

  private renderGroup(group: AreaGroup): TemplateResult {
    const homeless = group.areaId === null;
    return html`<section aria-labelledby="area-${group.areaId ?? "none"}">
      <h3 id="area-${group.areaId ?? "none"}">
        <ha-icon .icon=${homeless ? NO_AREA_ICON : (group.icon ?? AREA_ICON)}></ha-icon>
        <span class="area breakable">${homeless ? t("shell.thermostats.no_area") : group.name}</span>
        ${group.floorName === undefined ? undefined : html`<span class="floor breakable">${group.floorName}</span>`}
      </h3>
      ${this.renderTiles(plainTiles(group.thermostats), false)}
    </section>`;
  }

  /** A floor of the list by floor, or the group of the thermostats whose area is on no floor, or of those without area. */
  private renderFloor(group: FloorGroup): TemplateResult {
    const id = `floor-${group.floorId ?? group.kind}`;
    const icon = group.kind === "floor" ? group.icon : group.kind === "no-floor" ? NO_FLOOR_ICON : NO_AREA_ICON;
    const title = group.kind === "floor" ? group.name : t(group.kind === "no-floor" ? "shell.thermostats.no_floor" : "shell.thermostats.no_area");
    const items = group.thermostats.map(({ thermostat, areaName, areaIcon }) => ({ thermostat, room: areaName === undefined ? undefined : { name: areaName, icon: areaIcon } }));
    return html`<section aria-labelledby=${id}>
      <h3 id=${id}>
        <ha-icon .icon=${icon}></ha-icon>
        <span class="floor-name breakable">${title}</span>
      </h3>
      ${this.renderTiles(items, false)}
    </section>`;
  }

  protected override render(): TemplateResult {
    if (this.thermostats.length === 0) {
      return html`${renderAlert("info", t("shell.thermostats.empty"), "empty")}${this.renderTiles([], true)}`;
    }
    const hass = this.hass as HassAreas | undefined;
    const groups = groupByArea(this.thermostats, hass, this.locale);
    if (hasNoArea(groups)) {
      // No thermostat has an area: the list is ordered by name, without heading and without choice.
      return this.renderTiles(plainTiles(groups.flatMap((group) => group.thermostats)), true);
    }
    const floors = groupByFloor(this.thermostats, hass, this.locale);
    const floorOffered = hasFloor(floors);
    // A home without floor shows the list by area, without rewriting the stored choice, so the floors bring the list by floor back.
    const shown: Grouping = this.grouping === "floor" && !floorOffered ? "area" : this.grouping;
    const options: readonly Grouping[] = floorOffered ? ["floor", "area", "name"] : ["area", "name"];
    const toolbar = html`<div class="toolbar">${this.renderGrouping(options, shown)}</div>`;
    if (shown === "name") {
      const locale = this.locale === "" ? undefined : this.locale;
      const sorted = groups.flatMap((group) => group.thermostats).sort((left, right) => left.name.localeCompare(right.name, locale, { sensitivity: "base", numeric: true }));
      return html`${toolbar}${this.renderTiles(plainTiles(sorted), true)}`;
    }
    // The tile "New thermostat" ends the list, after the last group.
    const sections = shown === "floor" ? floors.map((group) => this.renderFloor(group)) : groups.map((group) => this.renderGroup(group));
    return html`${toolbar}${sections}
      <section class="new-section">${this.renderTiles([], true)}</section>`;
  }
}

defineElement("vtherm-thermostat-list", VThermThermostatList);
