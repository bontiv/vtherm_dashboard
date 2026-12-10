import { CORE_TOP_TABS, selectorOf } from "@vtherm/dashboard-sdk";
import type { AnyTranslations, ConfigErrors, ConfigValues, DiagramId, Hass } from "@vtherm/dashboard-sdk";
import { LitElement, css, html, unsafeCSS } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";

import type { PresetData, ThermostatList } from "../config/api.ts";
import { loadServerForms } from "../config/config-schemas.ts";
import { PRESET_PREFIX } from "../config/draft.ts";
import { translateErrorCode } from "../i18n.ts";
import { shell, t } from "../shell-translations.ts";
import {
  LABEL_ABOVE_HEIGHT,
  defaultOf,
  definitionOf,
  entityChoices,
  fieldLabelKey,
  formatInput,
  isFieldShown,
  isWideField,
  labelAbove,
  missingRequired,
  parseInput,
  selectOptions,
  shownValue,
  valueForSelector,
  valueFromSelector,
} from "./fields.ts";
import type { FieldSpec, SchemaName } from "./schemas.ts";
import { fieldsOf, onFormsChange } from "./schemas.ts";
import { buildPresetGrid, parseTemperature, presetOrderWarnings } from "./preset-table.ts";
import type { PresetCell, Situation } from "./preset-table.ts";
import { CENTRAL_REQUIRED_OPTIONS, WINDOW_METHOD_KEYS, borrowedFieldsOf, centralContributionId, centralWindowGaps, drivesValve, isAdvanced, thermostatTypeOf, windowMethodOf } from "./tab-definitions.ts";
import type { ConfigKind, TabDefinition, TabLayout, WindowMethod } from "./tab-definitions.ts";
import {
  cleanAttribute,
  cleanBoilerValue,
  cleanValue,
  commandsByUnderlying,
  joinBoilerService,
  joinCommand,
  missesValue,
  needsCommands,
  splitBoilerService,
  splitCommand,
  storedCommands,
  usedPredefinedAttribute,
  valueHasSpace,
} from "./commands.ts";
import type { CommandParts, PredefinedAttribute } from "./commands.ts";
import { degreesByUnderlying, entitiesByUnderlying, isPartlySet, perDeviceGroupOf, storedDegrees, storedEntities, underlyingsOf } from "./underlying-values.ts";
import type { PerDeviceGroup, PerDeviceKey } from "./underlying-values.ts";
import { renderCardActions } from "../components/card-actions.ts";
import { renderDeprecation } from "../components/deprecation-notice.ts";
import type { CardDraft } from "../components/card-actions.ts";
import { haState, isDefined, renderAlert, renderProgress, showMoreInfo } from "../components/ha.ts";
import { narrowStyles } from "../components/narrow-styles.ts";
import { diagramStyles, renderDiagram } from "../components/diagrams/index.ts";
import { diagramFormat } from "../components/field-help.ts";
import { diagramOfField, groupOfField, GROUP_DIAGRAMS } from "./field-diagrams.ts";
import "./insight-panels.ts";
import { NEW_THERMOSTAT } from "../router.ts";
import { followLink } from "../components/events.ts";
import { buildPath } from "../router.ts";

/** Translate a key that is built at run time. The catalogs of the native plugins have every key of their fields. */
type Translate = (key: string, params?: Readonly<Record<string, string | number>>) => string;

/** The commands of the underlyings of a thermostat on switch, one for each underlying. */
const COMMAND_FIELDS = new Set(["vswitch_on_command", "vswitch_off_command"]);

/** The services of the central boiler: an entity, an action, an attribute and a value. */
const BOILER_SERVICE_FIELDS = new Set(["central_boiler_activation_service", "central_boiler_deactivation_service"]);

/** The codes of Versatile Thermostat for a wrong number of entities per device, which the cards of a tab show under them. */
const PER_DEVICE_COUNT_ERRORS = new Set(["valve_regulation_nb_entities_incorrect", "sync_device_internal_temp_nb_entities_incorrect"]);

/** A value of a card that a change leaves as it is. */
const SKIP = Symbol("skip");

/** The form that holds the thresholds of the detection of a window by a drop of the temperature, with their defaults. */
const WINDOW_DROP_SCHEMA = "STEP_CENTRAL_WINDOW_DATA_SCHEMA";

/** Whether a value is set: not empty. */
const isSet = (value: unknown): boolean => value !== undefined && value !== null && value !== "" && !(Array.isArray(value) && value.length === 0);

/** The value of the event `value-changed` of a component of Home Assistant. */
type ValueChanged = CustomEvent<{ value: unknown }>;

/**
 * The services of Home Assistant, which the dashboard reads to list the actions of a domain, and what names them: `localize` and the
 * translations of the services, which Home Assistant loads on demand.
 */
type HassWithServices = Hass & {
  readonly services?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly localize?: (key: string) => string;
  readonly loadBackendTranslation?: (category: string, integration?: string) => Promise<unknown>;
};

/** The base class of the native tabs: it shows the forms of one tab of the flow of Versatile Thermostat and proposes the changes to the draft. */
export class NativeTabElement extends LitElement {
  static override properties = {
    hass: { attribute: false },
    thermostatId: { type: String },
    values: { attribute: false },
    centralValues: { attribute: false },
    errors: { attribute: false },
    missing: { attribute: false },
    proposeChanges: { attribute: false },
    draft: { attribute: false },
    language: { type: String },
    narrow: { type: Boolean },
    presetData: { state: true },
    centralPresetData: { state: true },
    presetInvalid: { state: true },
    suggestion: { state: true },
    picked: { state: true },
    focused: { state: true },
    insightOpen: { state: true },
  };

  static override styles = [
    narrowStyles,
    diagramStyles,
    css`
      :host {
        display: block;
        padding: 16px;
        color: var(--primary-text-color);
      }
      /* The card uses the width of the page, up to a width that stays readable. */
      ha-card {
        display: block;
        max-width: 1240px;
        transition: border-color 0.15s ease;
      }
      .card-content {
        padding: 0 16px 16px;
      }
      /* fallback: the card of the tab when ha-card is not defined. */
      .card {
        max-width: 1240px;
        padding: 16px;
        background-color: var(--vtherm-surface);
        border: 1px solid var(--vtherm-border);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      h2 {
        margin: 0 0 8px;
        font-size: 20px;
        font-weight: 500;
      }
      h3 {
        margin: 16px 0 8px;
        font-size: 14px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      .description,
      .help,
      .note {
        color: var(--secondary-text-color);
      }
      .description {
        margin: 0 0 16px;
      }
      .deprecation {
        display: block;
        margin: 0 0 16px;
      }
      .deprecation-link {
        display: inline-block;
        margin-inline-start: 4px;
        color: var(--primary-color);
      }
      /* The fields of a section are tiles: the grid adds columns with the width, and a list, a template or a block of commands takes
         the whole width. A tile is at least 300 px wide, so that the name of a field fits on one line next to the button (i) and the
         unit of its input: a name that wraps covers the value. */
      .fields {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
        column-gap: 16px;
        align-items: start;
        margin: 12px 0 0;
      }
      /* Each tile takes two rows of the grid: a band for the name that a control shows above its input, then the tile. The space
         between the tiles is their bottom margin, so that the band of a row without such a control has no height. */
      .fields > * {
        grid-row: span 2;
        margin-bottom: 12px;
      }
      .field {
        display: grid;
        grid-template-rows: subgrid;
        align-self: stretch;
        min-width: 0;
      }
      .label-band {
        grid-row: 1;
      }
      .field-body {
        grid-row: 2;
        display: grid;
        align-content: start;
        gap: 4px;
        min-width: 0;
      }
      /* A control that shows its name above its input, as the entity picker: its name moves up into the band, and its input starts
         where the inputs of the other tiles of the row start. The body stays in the second row, so that its height never makes the band
         taller. */
      .field.label-above > .label-band {
        height: ${unsafeCSS(`${LABEL_ABOVE_HEIGHT}px`)};
      }
      .field.label-above > .field-body {
        margin-top: ${unsafeCSS(`-${LABEL_ABOVE_HEIGHT}px`)};
      }
      /* Its button (i) moves down by the height of the name, to stay at the height of its input, as in the other tiles. */
      .field.label-above vtherm-field-help::part(toggle) {
        margin-top: ${unsafeCSS(`${LABEL_ABOVE_HEIGHT}px`)};
      }
      .wide {
        grid-column: 1 / -1;
      }
      /* A field with a help: the button (i) at the right of its control, the panel and the other lines under it, on the whole width. */
      .field.has-help > .field-body {
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: 4px;
      }
      .field.has-help:not(.boolean) > .field-body > :not(:first-child) {
        grid-column: 1 / -1;
      }
      .field.boolean.has-help > .field-body {
        grid-template-columns: auto minmax(0, 1fr) auto;
      }
      /* The diagram of a group of fields: a tile of the grid, on two columns when the grid has three. */
      .section-body {
        container-type: inline-size;
      }
      .diagram-tile {
        min-width: 0;
      }
      /* A diagram scales with its width: beyond this width, its labels would be larger than the text of the page. */
      .diagram-tile .diagram {
        max-width: 440px;
      }
      /* Three columns of 300 px and their gaps. */
      @container (min-width: 932px) {
        .diagram-tile {
          grid-column: span 2;
        }
      }
      .customize {
        display: grid;
        gap: 4px;
        margin: 16px 0 12px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color);
      }
      .switch {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        font-weight: 500;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 0 0 12px;
        padding: 0;
        list-style: none;
      }
      .chip {
        max-width: 100%;
        padding: 4px 12px;
        overflow-wrap: anywhere;
        color: var(--primary-text-color);
        background-color: var(--vtherm-surface-accent);
        border-radius: 16px;
      }
      .chip-label {
        color: var(--secondary-text-color);
      }
      .method {
        margin: 0 0 12px;
      }
      /* fallback: the choice of the method of detection, when ha-selector is not defined. */
      fieldset.method {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 24px;
        padding: 0;
        border: 0;
      }
      fieldset.method legend {
        margin-bottom: 8px;
        padding: 0;
        font-weight: 500;
      }
      ha-selector {
        display: block;
      }
      ha-expansion-panel,
      details.advanced,
      details.insights {
        margin: 12px 0;
      }
      .advanced .fields {
        margin: 12px 0 -8px;
      }
      /* The advanced settings read as a grouped block inside the card, distinct from the essential fields above. */
      ha-expansion-panel.advanced,
      details.advanced {
        padding: 0 12px;
        background-color: var(--vtherm-surface-accent);
        border-radius: var(--ha-card-border-radius, 12px);
        transition: background-color 0.15s ease;
      }
      /* Opened, the panel is the surface that holds its fields: the group reads a step closer than the card. */
      details.advanced[open] {
        padding-bottom: 4px;
        background-color: var(--vtherm-surface);
        border: 1px solid var(--vtherm-border);
      }
      details.advanced:not([open]):hover {
        background-color: var(--divider-color);
      }
      /* fallback: the panel of the advanced settings, when ha-expansion-panel is not defined. */
      .insight {
        padding: 12px 0 4px;
      }
      details.advanced summary,
      details.insights summary {
        min-height: 48px;
        display: flex;
        align-items: center;
        font-weight: 500;
        cursor: pointer;
      }
      details.advanced summary::-webkit-details-marker,
      details.insights summary::-webkit-details-marker {
        display: none;
      }
      details.advanced summary::before,
      details.insights summary::before {
        content: "▸";
        margin-inline-end: 8px;
      }
      details.advanced[open] summary::before,
      details.insights[open] summary::before {
        content: "▾";
      }
      .commands .row {
        display: grid;
        gap: 8px;
        padding: 8px 0;
        border-top: 1px solid var(--divider-color);
      }
      .commands .entity {
        font-weight: 500;
      }
      .commands .requirement {
        color: var(--secondary-text-color);
      }
      /* The values per device: one card per underlying. Cards without a diagram share the width; a card with the curve of its valve
         takes the whole width, its values beside its curve when there is room for both. */
      .per-device {
        display: grid;
        gap: 12px;
        margin: 12px 0;
      }
      .device-cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
        gap: 12px;
      }
      .per-device.with-diagram .device-cards {
        grid-template-columns: minmax(0, 1fr);
      }
      .device-card {
        display: grid;
        gap: 8px;
        min-width: 0;
        padding: 12px;
        border: 1px solid var(--vtherm-border, var(--divider-color));
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .device-card.extra {
        border-style: dashed;
      }
      .device-title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .device-card {
        container-type: inline-size;
      }
      .device-body {
        display: grid;
        gap: 12px;
        grid-template-columns: minmax(0, 1fr);
      }
      .device-body .diagram-tile {
        grid-column: auto;
      }
      .device-fields {
        display: grid;
        gap: 12px;
        align-content: start;
        min-width: 0;
      }
      .device-field {
        display: grid;
        gap: 4px;
        min-width: 0;
      }
      .device-control {
        min-width: 0;
      }
      /* Two columns of 300 px: the values, then the curve. */
      @container (min-width: 616px) {
        .device-body:has(> .diagram-tile) {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        }
      }
      .entity-link {
        padding: 0;
        font: inherit;
        color: var(--primary-color);
        background: none;
        border: 0;
        cursor: pointer;
        text-align: inherit;
      }
      .progress {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--secondary-text-color);
      }
      /* fallback: the controls and the messages of the fallback, when the components of Home Assistant are not defined. */
      .field.boolean > .field-body {
        grid-template-columns: auto minmax(0, 1fr);
        align-items: start;
        column-gap: 8px;
      }
      .field.boolean .help,
      .field.boolean .note,
      .field.boolean .error {
        grid-column: 2;
      }
      label {
        font-weight: 500;
      }
      input[type="text"],
      input[type="number"],
      select,
      textarea {
        box-sizing: border-box;
        width: 100%;
        padding: 8px;
        font: inherit;
        color: var(--primary-text-color);
        background-color: var(--vtherm-surface);
        border: 1px solid var(--vtherm-border);
        border-radius: 4px;
      }
      textarea {
        min-height: 64px;
        resize: vertical;
      }
      input:focus-visible,
      select:focus-visible,
      textarea:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }
      /* A disabled control reads as muted, and keeps the shape of its resting control. */
      input:disabled,
      select:disabled,
      textarea:disabled {
        color: var(--secondary-text-color);
        background-color: var(--vtherm-surface-accent);
        border-color: var(--divider-color);
        cursor: not-allowed;
      }
      [aria-invalid="true"] {
        border-color: var(--error-color);
      }
      [aria-invalid="true"]:focus-visible {
        outline-color: var(--error-color);
      }
      .error,
      .alert.error,
      .required-note,
      label.missing {
        color: var(--error-color);
      }
      /* The theme color of the error, given to the lines and labels of the fields of Home Assistant that are required and empty. */
      .field.missing ha-selector,
      .device-field.missing ha-selector {
        --mdc-text-field-idle-line-color: var(--error-color);
        --mdc-text-field-hover-line-color: var(--error-color);
        --mdc-text-field-label-ink-color: var(--error-color);
        --mdc-select-idle-line-color: var(--error-color);
        --mdc-select-hover-line-color: var(--error-color);
        --mdc-select-label-ink-color: var(--error-color);
        --mdc-select-dropdown-icon-color: var(--error-color);
      }
      .alert {
        margin: 0 0 12px;
        padding: 8px 12px;
        border: 1px solid currentColor;
        border-radius: 4px;
      }
      button.fallback {
        padding: 4px 8px;
        font: inherit;
        color: var(--primary-color);
        background: none;
        border: 1px solid var(--primary-color);
        border-radius: 4px;
        cursor: pointer;
      }
      /* The table of the presets: the colors come from the theme, and the container query folds it into one block for each preset. */
      .preset-table {
        container-type: inline-size;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th,
      td {
        padding: 4px 8px;
        text-align: left;
        border-bottom: 1px solid var(--divider-color);
      }
      thead th {
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      tbody th {
        font-weight: 500;
      }
      td {
        white-space: nowrap;
      }
      td.empty,
      .unit {
        color: var(--secondary-text-color);
      }
      td input[type="number"] {
        width: 6.5em;
        padding: 4px 8px;
        background-color: var(--input-fill-color, var(--card-background-color));
      }
      td.changed input[type="number"] {
        border-color: var(--primary-color);
      }
      td input[type="number"][aria-invalid="true"] {
        border-color: var(--error-color);
      }
      .dot {
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-inline-start: 4px;
        border-radius: 50%;
        background-color: var(--primary-color);
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @container (max-width: 520px) {
        table,
        tbody,
        tr,
        th,
        td {
          display: block;
        }
        thead {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
        }
        tbody tr {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          padding: 8px 0;
          border-bottom: 1px solid var(--divider-color);
        }
        tbody th {
          grid-column: 1 / -1;
          padding: 0;
          border: 0;
        }
        tbody td {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
          padding: 0;
          border: 0;
        }
        td::before {
          content: attr(data-label);
          flex: 0 0 100%;
          font-size: 12px;
          color: var(--secondary-text-color);
        }
      }
    `,
  ];

  /** The tab that the element shows. Set by the class that `defineNativeTab` creates. */
  static definition: TabDefinition;

  /** The kind of configuration that the element edits. */
  static kind: ConfigKind;

  /** The translations of the native plugin of the tab. */
  static translations: AnyTranslations;

  declare hass: Hass | undefined;
  declare thermostatId: string;
  declare values: ConfigValues;
  declare centralValues: ConfigValues;
  declare errors: ConfigErrors;
  /** The keys of the required fields that a creation still misses in this section: they are shown in red, and say that they are required. */
  declare missing: readonly string[];
  declare proposeChanges: (changes: ConfigValues) => void;
  /** The state of the draft and its commands: the save actions at the foot of the card. None when the configuration cannot be saved. */
  declare draft: CardDraft | undefined;
  declare language: string;
  declare narrow: boolean;
  declare presetData: readonly PresetData[] | undefined;
  declare centralPresetData: readonly PresetData[] | undefined;
  declare suggestion: string | null | undefined;
  /** The cells of the table of the presets whose typed text is refused, by preset: the text stays in the cell, out of the draft. */
  declare presetInvalid: Readonly<Record<string, { readonly text: string; readonly message: string }>>;
  /** The method of detection of a window that the user picked on the page, until the draft is saved or discarded. */
  declare picked: WindowMethod | undefined;
  /** The key of the field that has the focus, which the diagrams highlight. */
  declare focused: string | undefined;
  /** Whether the panel of estimation is open: its history is read only then. */
  declare insightOpen: boolean;
  /** The values that the diagrams of the section show: the own values, and the central ones of a section that inherits. */
  private effective: ConfigValues = {};
  /** The fields of a group whose diagram is a tile of the grid: their own help does not repeat it. */
  private tiled: ReadonlySet<string> = new Set();

  private loadedFor = "";
  /**
   * The rows of commands drawn as a raw text field, by field and position. A row joins the set when it is drawn with a value that the
   * structured controls cannot show, and stays a raw text field until the draft settles or the thermostat changes: its controls never
   * change while the user types in it.
   */
  private rawRows = new Set<string>();
  /** The rows of commands with a common action drawn with the free attribute and value, for the same reason. */
  private freeRows = new Set<string>();
  /** The domains whose translations of the services were asked for, to name the actions. */
  private serviceNamesAsked = new Set<string>();
  /**
   * The entities of the services of the boiler picked before their action, by field: nothing is stored until an action is chosen, so
   * the entity waits here until the draft settles or the thermostat changes.
   */
  private pendingEntities = new Map<string, string>();
  /** Whether this opening of the tab asked the backend for its forms. A failed read is tried again at the next opening. */
  private formsRequested = false;
  /** Stops drawing the tab again when the forms change. */
  private stopFormsWatch: (() => void) | undefined;

  constructor() {
    super();
    this.hass = undefined;
    this.thermostatId = "";
    this.values = {};
    this.centralValues = {};
    this.errors = {};
    this.missing = [];
    this.proposeChanges = () => undefined;
    this.draft = undefined;
    this.language = "";
    this.narrow = false;
    this.presetData = undefined;
    this.centralPresetData = undefined;
    this.suggestion = undefined;
    this.presetInvalid = {};
    this.picked = undefined;
    this.focused = undefined;
    this.insightOpen = false;
  }

  private get statics(): typeof NativeTabElement {
    return this.constructor as typeof NativeTabElement;
  }

  /** Translate a key of the catalog of the plugin. */
  protected text: Translate = (key, params) => (this.statics.translations.t as Translate)(key, params);

  private get unit(): string | undefined {
    return this.hass?.config?.unit_system?.temperature;
  }

  /** Whether a central configuration exists, which the inherited values come from. */
  private get hasCentral(): boolean {
    return this.statics.kind === "central" || Object.keys(this.centralValues).length > 0;
  }

  /** The layout of the tab for the values of the draft. */
  protected layout(): TabLayout {
    const { definition, kind } = this.statics;
    const layoutOf = kind === "thermostat" ? definition.thermostat : definition.central;
    return layoutOf === undefined ? { base: [] } : layoutOf(this.values);
  }

  /** Whether the tab uses the values of the central configuration. */
  /**
   * Whether a field is an option that needs the central configuration while there is none: Versatile Thermostat refuses it, so it is
   * disabled and shown off.
   */
  private needsMissingCentral(field: FieldSpec, layout: TabLayout): boolean {
    return !this.hasCentral && (field.key === layout.inherit || CENTRAL_REQUIRED_OPTIONS.has(field.key));
  }

  private inherits(layout: TabLayout): boolean {
    return layout.inherit !== undefined && this.hasCentral && this.values[layout.inherit] !== false;
  }

  private propose(changes: ConfigValues): void {
    this.proposeChanges(changes);
  }

  /** Propose the new value of a field. */
  private applyChange(field: FieldSpec, value: unknown): void {
    this.propose({ [field.key]: value });
  }

  /** The user changed a control of the fallback. */
  private onFieldChange(field: FieldSpec, input: string | boolean): void {
    this.applyChange(field, parseInput(field, input));
  }

  /** The user changed a control of Home Assistant. */
  private onSelectorChange(field: FieldSpec, event: ValueChanged): void {
    event.stopPropagation();
    this.applyChange(field, valueFromSelector(field, event.detail.value));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // The forms of the backend arrive after the first drawing: the tab is drawn again with them, without changing the draft.
    this.stopFormsWatch = onFormsChange(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopFormsWatch?.();
    this.stopFormsWatch = undefined;
    this.formsRequested = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (this.hass === undefined) {
      return;
    }
    if (!this.formsRequested) {
      this.formsRequested = true;
      void loadServerForms(this.hass);
    }
    const layout = this.layout();
    const key = `${this.thermostatId}|${this.statics.kind}`;
    // A draft that is no longer dirty was saved or discarded: the temperatures are read again, as the cells mark the changes by comparing them
    // with the temperatures that were read.
    const settled = (changed.get("draft") as CardDraft | undefined)?.dirty === true && this.draft?.dirty !== true;
    if (settled || changed.has("thermostatId")) {
      this.picked = undefined;
      this.rawRows.clear();
      this.freeRows.clear();
      this.pendingEntities.clear();
    }
    if (layout.presets === true && (this.loadedFor !== key || settled)) {
      this.loadedFor = key;
      this.presetInvalid = {};
      void this.loadPresets();
    }
    if (this.statics.definition.tab === "humidity" && (changed.has("values") || this.suggestion === undefined)) {
      void this.loadSuggestion();
    }
  }

  private async loadPresets(): Promise<void> {
    const hass = this.hass as Hass;
    try {
      const list = await hass.callWS<ThermostatList>({ type: "vtherm_dashboard/get_thermostats" });
      const central = list.central_config_id;
      const own = this.statics.kind === "thermostat" ? this.thermostatId : central;
      const read = async (entryId: string | null) =>
        entryId === null || entryId === "" ? [] : (await hass.callWS<{ presets: PresetData[] }>({ type: "vtherm_dashboard/get_presets", entry_id: entryId })).presets;
      this.presetData = await read(own);
      this.centralPresetData = this.statics.kind === "thermostat" ? await read(central) : [];
    } catch {
      this.presetData = [];
      this.centralPresetData = [];
    }
  }

  private async loadSuggestion(): Promise<void> {
    const sensor = this.values["temperature_sensor_entity_id"];
    if (this.hass === undefined || typeof sensor !== "string" || this.values["humidity_sensor_entity_id"]) {
      this.suggestion = null;
      return;
    }
    try {
      this.suggestion = (await this.hass.callWS<{ entity_id: string | null }>({ type: "vtherm_dashboard/get_humidity_suggestion", temperature_sensor: sensor })).entity_id;
    } catch {
      this.suggestion = null;
    }
  }

  private fieldError(key: string): string | undefined {
    const code = this.errors[key];
    return code === undefined ? undefined : translateErrorCode(shell, code);
  }

  private label(field: FieldSpec): string {
    return this.text(fieldLabelKey(field.key, this.statics.translations.english));
  }

  /** A text of the catalog for a field, such as `hint.cycle_min`, if the catalog has it. */
  private fieldText(prefix: "hint" | "info" | "help", field: FieldSpec): string | undefined {
    const key = `${prefix}.${field.key}`;
    return key in this.statics.translations.english ? this.text(key) : undefined;
  }

  /** The text under the control: the hint of the dashboard, otherwise the help of Versatile Thermostat. */
  private helpText(field: FieldSpec): string | undefined {
    return this.fieldText("hint", field) ?? this.fieldText("help", field);
  }

  /** The explanation of the panel of help: the one of the dashboard, otherwise the help of Versatile Thermostat when the hint is another text. */
  private infoText(field: FieldSpec): string | undefined {
    const info = this.fieldText("info", field);
    if (info !== undefined) {
      return info;
    }
    const hint = this.fieldText("hint", field);
    const help = this.fieldText("help", field);
    return hint !== undefined && help !== undefined && help !== hint ? help : undefined;
  }

  /** The diagram in the panel of help of a field: none when the diagram of its group is a tile of the grid. */
  private fieldDiagram(field: FieldSpec): DiagramId | undefined {
    return this.tiled.has(field.key) ? undefined : diagramOfField(field.key, this.values);
  }

  /** Whether a field has a help with a button (i): an explanation or a diagram. */
  private hasHelp(field: FieldSpec): boolean {
    return this.infoText(field) !== undefined || this.fieldDiagram(field) !== undefined;
  }

  /** The setting that a diagram highlights: the field that has the focus when the diagram shows it, otherwise the field of the help. */
  private highlightFor(diagram: DiagramId, key: string | undefined): string | undefined {
    return this.focused !== undefined && diagramOfField(this.focused, this.values) === diagram ? this.focused : key;
  }

  /** The help of a field: its button (i) and its panel, in the grid of the field. */
  private renderFieldHelp(field: FieldSpec): TemplateResult | undefined {
    if (!this.hasHelp(field)) {
      return undefined;
    }
    const diagram = this.fieldDiagram(field);
    return html`<vtherm-field-help
      in-field
      .label=${this.label(field)}
      .info=${this.infoText(field)}
      .diagram=${diagram}
      .values=${this.effective}
      .highlight=${diagram === undefined ? undefined : this.highlightFor(diagram, field.key)}
    ></vtherm-field-help>`;
  }

  /** The diagram of a group of fields, as a tile of the grid of the section. */
  private renderDiagramTile(diagram: DiagramId): TemplateResult {
    const focus = this.highlightFor(diagram, undefined);
    return html`<div class="diagram-tile" data-diagram=${diagram}>
      ${renderDiagram(diagram, { values: this.effective, ...(focus === undefined ? {} : { focus }), format: diagramFormat })}
    </div>`;
  }

  /** Remember the field that has the focus, so that the diagrams highlight its setting. */
  private readonly onFocusIn = (event: FocusEvent): void => {
    const field = event
      .composedPath()
      .find((target): target is HTMLElement => target instanceof HTMLElement && (target.classList.contains("field") || target.classList.contains("device-field")));
    const key = field?.dataset["key"];
    if (key !== this.focused) {
      this.focused = key;
    }
  };

  private help(field: FieldSpec): TemplateResult | undefined {
    const text = this.helpText(field);
    return text === undefined ? undefined : html`<div class="help" id="help-${field.key}">${text}</div>`;
  }

  private optionLabel(field: FieldSpec, option: string): string {
    const key = `option.${field.translation_key ?? field.key}.${option}`;
    return key in this.statics.translations.english ? this.text(key) : option;
  }

  /** The name of an entity, as Home Assistant shows it, and its identifier when it has none. A short name has no identifier. */
  private entityName(entityId: string, short = false): string {
    const name = (this.hass?.states[entityId]?.attributes["friendly_name"] as string | undefined) ?? "";
    return name === "" ? entityId : short ? name : `${name} (${entityId})`;
  }

  /** An entity shown outside a picker: a click opens its card in Home Assistant. */
  private renderEntity(entityId: string, short = false): TemplateResult | string {
    if (this.hass?.states[entityId] === undefined) {
      return entityId;
    }
    // fallback: a link button rather than ha-button, which would be too heavy inside a line of text.
    return html`<button class="entity-link" title=${entityId} @click=${(event: Event) => showMoreInfo(event.currentTarget as EventTarget, entityId, this.hass?.states)}>
      ${this.entityName(entityId, short)}
    </button>`;
  }

  /** Show a value of the central configuration, read-only, with the names of its entities. */
  private readOnlyValue(field: FieldSpec, value: unknown): TemplateResult | string {
    if (value === undefined || value === null || value === "") {
      return t("config.none");
    }
    if (field.kind === "boolean") {
      return value === true ? t("config.yes") : t("config.no");
    }
    if (field.kind === "select") {
      return this.optionLabel(field, String(value));
    }
    if (field.kind === "entity") {
      const entities = Array.isArray(value) ? value.map(String) : [String(value)];
      return html`${entities.map((entity, index) => html`${index === 0 ? "" : ", "}${this.renderEntity(entity, true)}`)}`;
    }
    return Array.isArray(value) ? value.join(", ") : String(value);
  }

  /** A button of Home Assistant, or a plain button when `ha-button` is not defined. */
  private renderButton(label: string, onClick: () => void): TemplateResult {
    if (isDefined("ha-button")) {
      return html`<ha-button appearance="plain" size="small" @click=${onClick}>${label}</ha-button>`;
    }
    // fallback: ha-button is not defined.
    return html`<button class="fallback" @click=${onClick}>${label}</button>`;
  }

  private renderSuggestion(field: FieldSpec): TemplateResult | undefined {
    if (field.key !== "humidity_sensor_entity_id" || typeof this.suggestion !== "string") {
      return undefined;
    }
    const entity = this.suggestion;
    return html`<div class="note">
      ${t("config.suggested", { entity: "" })}${this.renderEntity(entity)}
      ${this.renderButton(t("config.use_suggestion"), () => this.propose({ humidity_sensor_entity_id: entity }))}
    </div>`;
  }

  private renderField(field: FieldSpec, layout: TabLayout, ha: boolean): TemplateResult | undefined {
    if (!isFieldShown(field, this.values)) {
      return undefined;
    }
    if (COMMAND_FIELDS.has(field.key)) {
      return this.renderCommands(field, ha);
    }
    if (ha && BOILER_SERVICE_FIELDS.has(field.key)) {
      return this.renderBoilerService(field);
    }
    return ha ? this.renderSelector(field, layout) : this.renderFallbackField(field, layout);
  }

  /** The classes of the tile of a field: `wide` for a field that takes the whole width of the grid. */
  private fieldClass(field: FieldSpec, extra: string): string {
    return ["field", isWideField(field) ? "wide" : "", this.hasHelp(field) ? "has-help" : "", extra].filter(Boolean).join(" ");
  }

  /** Whether a creation still misses this field: it is required and empty. */
  private isMissing(field: FieldSpec): boolean {
    return this.missing.includes(field.key);
  }

  /** The words that say that a field is required, so that its color is not the only sign. */
  private renderRequiredNote(field: FieldSpec): TemplateResult {
    return html`<div class="required-note" id="required-${field.key}">${t("creation.required")}</div>`;
  }

  /** A field drawn with the `ha-selector` of Home Assistant. */
  private renderSelector(field: FieldSpec, layout: TabLayout): TemplateResult {
    const error = this.fieldError(field.key);
    const value = shownValue(field, this.values, this.unit);
    const disabled = this.needsMissingCentral(field, layout);
    // The current value is kept when the form does not list it, such as an algorithm whose thermostat plugin was removed.
    const extra = field.kind === "select" ? selectOptions(field, value) : [];
    const selector = selectorOf(definitionOf(field, (option) => this.optionLabel(field, option), extra));
    const missing = this.isMissing(field);
    return html`<div class=${this.fieldClass(field, [missing ? "missing" : "", labelAbove(field) ? "label-above" : ""].filter(Boolean).join(" "))} data-key=${field.key}><div class="label-band"></div><div class="field-body">
      <ha-selector
        aria-invalid=${missing ? "true" : "false"}
        aria-describedby=${missing ? `required-${field.key}` : ""}
        .hass=${this.hass}
        .selector=${selector}
        .value=${disabled ? false : valueForSelector(field, value)}
        .label=${this.label(field)}
        .helper=${this.helpText(field)}
        .required=${field.required}
        .disabled=${disabled}
        @value-changed=${(event: ValueChanged) => this.onSelectorChange(field, event)}
      ></ha-selector>
      ${missing ? this.renderRequiredNote(field) : undefined}
      ${disabled ? html`<div class="note">${t("config.no_central")}</div>` : undefined} ${this.renderSuggestion(field)}
      ${error === undefined ? undefined : renderAlert("error", error, "field-error")} ${this.renderFieldHelp(field)}
    </div></div>`;
  }

  /** A text field of Home Assistant, used for a command that the structured controls cannot show. */
  private renderTextSelector(label: string, value: string, onChange: (value: string) => void): TemplateResult {
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${{ text: {} }}
      .value=${value}
      .label=${label}
      .required=${false}
      @value-changed=${(event: ValueChanged) => {
        event.stopPropagation();
        onChange(String(event.detail.value ?? "").trim());
      }}
    ></ha-selector>`;
  }

  /** The name of an action, as Home Assistant names it once the translations of the services of its domain are loaded, else its id. */
  private actionLabel(domain: string, action: string): string {
    const hass = this.hass as HassWithServices | undefined;
    const name = hass?.localize?.(`component.${domain}.services.${action}.name`);
    return typeof name === "string" && name !== "" ? name : action;
  }

  /** Ask Home Assistant once for the translations of the services of a domain, which name its actions. */
  private askServiceNames(domain: string): void {
    const hass = this.hass as HassWithServices | undefined;
    if (this.serviceNamesAsked.has(domain) || hass?.loadBackendTranslation === undefined) {
      return;
    }
    this.serviceNamesAsked.add(domain);
    // Home Assistant gives a new hass with the names once they are loaded; the tab is drawn again with it.
    void hass
      .loadBackendTranslation("services", domain)
      .then(() => this.requestUpdate())
      .catch(() => undefined);
  }

  /** A text field of Home Assistant that sends what the user types, cleaned, at each key. */
  private renderPartField(label: string, value: string, onChange: (value: string) => void, disabled = false): TemplateResult {
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${{ text: {} }}
      .value=${value}
      .label=${label}
      .required=${false}
      .disabled=${disabled}
      @value-changed=${(event: ValueChanged) => {
        event.stopPropagation();
        onChange(String(event.detail.value ?? ""));
      }}
    ></ha-selector>`;
  }

  /** The control of the value of a predefined attribute: a state of the device, or a temperature within its limits. */
  private renderPredefinedValue(entity: string, parts: CommandParts, predefined: PredefinedAttribute, onParts: (parts: CommandParts) => void): TemplateResult {
    const store = (value: unknown) => {
      const text = value === undefined || value === null ? "" : String(value);
      onParts({ action: parts.action, attribute: text === "" ? "" : predefined.attribute, value: text });
    };
    const label = t("config.command.value_of", { attribute: predefined.attribute });
    if (predefined.kind === "temperature") {
      const attributes = this.hass?.states[entity]?.attributes ?? {};
      const limit = (key: string, fallback: number) => (typeof attributes[key] === "number" ? (attributes[key] as number) : fallback);
      const selector = { number: { min: limit("min_temp", 7), max: limit("max_temp", 35), step: limit("target_temp_step", 0.5), mode: "box", ...(this.unit === undefined ? {} : { unit_of_measurement: this.unit }) } };
      return html`<ha-selector
        .hass=${this.hass}
        .selector=${selector}
        .value=${parts.value === "" ? undefined : Number(parts.value)}
        .label=${label}
        .required=${false}
        @value-changed=${(event: ValueChanged) => {
          event.stopPropagation();
          store(event.detail.value);
        }}
      ></ha-selector>`;
    }
    const state = { entity_id: entity, ...(predefined.stateAttribute === undefined ? {} : { attribute: predefined.stateAttribute }) };
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${{ state }}
      .value=${parts.value === "" ? undefined : parts.value}
      .label=${label}
      .required=${false}
      @value-changed=${(event: ValueChanged) => {
        event.stopPropagation();
        store(event.detail.value);
      }}
    ></ha-selector>`;
  }

  /**
   * The command of one underlying: the controls of `renderActionControls` for the domain of its entity. A value that these controls
   * cannot show is shown as it is in a raw text field, which stays for the row while the user types (see `rawRows`).
   *
   * @param row - The identifier of the row: the field and the position.
   * @param entity - The entity that the command applies to, if any.
   * @param text - The stored command.
   * @param onChange - Called with the new command.
   */
  private renderCommandRow(row: string, entity: string | undefined, text: string, onChange: (text: string) => void): TemplateResult {
    const services = (this.hass as HassWithServices | undefined)?.services;
    const domain = entity?.split(".")[0] ?? "";
    const parts = splitCommand(text);
    if (parts === undefined || services === undefined || domain === "" || !isDefined("ha-selector")) {
      this.rawRows.add(row);
    }
    if (this.rawRows.has(row) || parts === undefined || entity === undefined) {
      return this.renderTextSelector(t("config.command.raw"), text, onChange);
    }
    return this.renderActionControls(row, entity, parts, (next) => onChange(joinCommand(next)), false);
  }

  /**
   * The action of a command, among the actions of the domain of its entity, then the predefined value of a common action, or the free
   * attribute and value. A common action with another attribute keeps the free fields while the user types (see `freeRows`).
   *
   * @param row - The identifier of the row.
   * @param entity - The entity that the command applies to.
   * @param parts - The parts of the command. For the boiler, an action of another domain than the entity's is `domain.action`.
   * @param onParts - Called with the new parts.
   * @param boiler - Whether the command is a service of the central boiler, whose value may hold a space but cannot be missing.
   */
  private renderActionControls(row: string, entity: string, parts: CommandParts, onParts: (parts: CommandParts) => void, boiler: boolean): TemplateResult {
    const services = (this.hass as HassWithServices | undefined)?.services;
    const domain = entity.split(".")[0] ?? "";
    this.askServiceNames(domain);
    const actions = Object.keys(services?.[domain] ?? {});
    const known = parts.action === "" || actions.includes(parts.action);
    const options = [...actions, ...(known ? [] : [parts.action])].map((action) => ({ value: action, label: this.actionLabel(domain, action) }));
    let predefined = known ? usedPredefinedAttribute(domain, parts) : undefined;
    if (predefined?.kind === "temperature" && parts.value !== "" && !Number.isFinite(Number(parts.value))) {
      predefined = undefined;
    }
    if (predefined === undefined && parts.action !== "" && usedPredefinedAttribute(domain, { ...parts, attribute: "" }) !== undefined) {
      // A common action with another attribute: the free fields stay for this row, even if the user clears the attribute.
      this.freeRows.add(row);
    }
    if (this.freeRows.has(row)) {
      predefined = undefined;
    }
    const action = html`<ha-selector
      .hass=${this.hass}
      .selector=${{ select: { options, mode: "dropdown" } }}
      .value=${parts.action === "" ? undefined : parts.action}
      .label=${t("config.command.action")}
      .required=${false}
      @value-changed=${(event: ValueChanged) => {
        event.stopPropagation();
        // Another action has its own attribute: the attribute and the value of the previous one are cleared.
        this.freeRows.delete(row);
        onParts({ action: String(event.detail.value ?? ""), attribute: "", value: "" });
      }}
    ></ha-selector>`;
    const clean = boiler ? cleanBoilerValue : cleanValue;
    let fields: TemplateResult | undefined;
    if (parts.action === "") {
      fields = undefined;
    } else if (predefined !== undefined) {
      fields = this.renderPredefinedValue(entity, parts, predefined, onParts);
    } else {
      fields = html`${this.renderPartField(t("config.command.attribute_name"), parts.attribute, (attribute) => {
        const cleaned = cleanAttribute(attribute);
        onParts({ action: parts.action, attribute: cleaned, value: cleaned === "" ? "" : parts.value });
      })}
      ${this.renderPartField(t("config.command.value"), parts.value, (value) => onParts({ ...parts, value: clean(value) }), parts.attribute === "")}`;
    }
    const unknown = boiler ? t("config.command.unknown_boiler_action") : t("config.command.unknown_action");
    return html`${action} ${fields}
      ${known ? undefined : renderAlert("warning", unknown, "command-note")}
      ${predefined !== undefined && !predefined.isState ? renderAlert("info", t("config.command.not_a_state"), "command-note") : undefined}
      ${!boiler && valueHasSpace(parts) ? renderAlert("error", t("config.command.space_in_value"), "command-note") : undefined}
      ${boiler && missesValue(parts) ? renderAlert("error", t("config.command.value_required"), "command-note") : undefined}`;
  }

  /** The commands of a thermostat on switch: one for each underlying, in front of it. */
  private renderCommands(field: FieldSpec, ha: boolean): TemplateResult {
    const underlyings = Array.isArray(this.values["underlying_entity_ids"]) ? (this.values["underlying_entity_ids"] as unknown[]).map(String) : [];
    const commands = commandsByUnderlying(this.values[field.key], underlyings.length);
    const error = this.fieldError(field.key);
    const set = (index: number, text: string) => {
      const next = [...commands];
      next[index] = text;
      this.applyChange(field, storedCommands(next));
    };
    const id = (index: number) => (index === 0 ? `field-${field.key}` : `field-${field.key}-${index}`);
    const rows = commands.map((text, index) => {
      const entity = underlyings[index];
      const requirement = entity === undefined ? "" : needsCommands(entity) ? t("config.command.required") : t("config.command.optional");
      const control = ha
        ? this.renderCommandRow(`${field.key}:${index}`, entity, text, (value) => set(index, value))
        : // fallback: one plain text field for each underlying, when ha-selector is not defined.
          html`<input type="text" id=${id(index)} .value=${text} @change=${(event: Event) => set(index, (event.target as HTMLInputElement).value.trim())} />`;
      return html`<div class="row" data-index=${index}>
        <div><span class="entity">${entity === undefined ? "" : this.renderEntity(entity)}</span> <span class="requirement">${requirement}</span></div>
        ${control}
      </div>`;
    });
    return html`<div class=${this.fieldClass(field, "commands")} data-key=${field.key}><div class="label-band"></div><div class="field-body">
      ${ha ? html`<div class="label"><strong>${this.label(field)}</strong></div>` : html`<label for=${id(0)}>${this.label(field)}</label>`} ${this.help(field)}
      ${underlyings.length === 0 && commands.length === 0 ? html`<div class="note">${t("config.command.no_underlying")}</div>` : rows}
      ${error === undefined ? undefined : renderAlert("error", error, "field-error")} ${this.renderFieldHelp(field)}
    </div></div>`;
  }

  /**
   * A service of the central boiler: the entity, then the controls of `renderActionControls` for the domain of that entity, stored as
   * `entity_id/domain.action[/attribute:value]`. A service that these controls cannot show, such as a template, is shown as it is in a
   * raw text field, which stays while the user types (see `rawRows`). An entity picked before its action waits in `pendingEntities`.
   */
  private renderBoilerService(field: FieldSpec): TemplateResult {
    const text = typeof this.values[field.key] === "string" ? (this.values[field.key] as string) : "";
    const row = `boiler:${field.key}`;
    const stored = splitBoilerService(text);
    if (stored === undefined || (this.hass as HassWithServices | undefined)?.services === undefined) {
      this.rawRows.add(row);
    }
    const error = this.fieldError(field.key);
    const store = (value: string) => this.applyChange(field, value === "" ? null : value);
    const raw = this.rawRows.has(row) || stored === undefined;
    let controls: TemplateResult;
    if (raw) {
      controls = this.renderTextSelector(this.label(field), text, store);
    } else {
      const entity = stored.entity !== "" ? stored.entity : (this.pendingEntities.get(field.key) ?? "");
      const domain = entity.split(".")[0] ?? "";
      // An action of another domain than the entity's is shown with its domain, as an action that the device does not offer.
      const action = stored.action === "" || stored.domain === domain ? stored.action : `${stored.domain}.${stored.action}`;
      const wait = (picked: string) => {
        if (picked === "") {
          this.pendingEntities.delete(field.key);
        } else {
          this.pendingEntities.set(field.key, picked);
        }
        // The draft may already hold no service: the tab is drawn again to show the entity that waits.
        this.requestUpdate();
        store("");
      };
      const storeParts = (next: CommandParts) => {
        if (next.action === "") {
          wait(entity);
          return;
        }
        const dot = next.action.indexOf(".");
        const target = dot < 0 ? { domain, action: next.action } : { domain: next.action.slice(0, dot), action: next.action.slice(dot + 1) };
        store(joinBoilerService({ ...next, entity, ...target }));
      };
      const pickEntity = (picked: string) => {
        this.freeRows.delete(row);
        if (picked !== "" && stored.action !== "" && picked.split(".")[0] === domain) {
          store(joinBoilerService({ ...stored, entity: picked }));
          return;
        }
        // An entity of another domain has other actions: the action, the attribute and the value are cleared.
        wait(picked);
      };
      controls = html`<ha-selector
          .hass=${this.hass}
          .selector=${{ entity: {} }}
          .value=${entity === "" ? undefined : entity}
          .label=${t("config.boiler.entity")}
          .required=${false}
          @value-changed=${(event: ValueChanged) => {
            event.stopPropagation();
            pickEntity(String(event.detail.value ?? ""));
          }}
        ></ha-selector>
        ${entity === "" ? undefined : this.renderActionControls(row, entity, { action, attribute: stored.attribute, value: stored.value }, storeParts, true)}`;
    }
    return html`<div class=${this.fieldClass(field, "boiler-service")} data-key=${field.key}><div class="label-band"></div><div class="field-body">
      ${raw ? undefined : html`<div class="label"><strong>${this.label(field)}</strong></div>`} ${this.help(field)} ${controls}
      ${error === undefined ? undefined : renderAlert("error", error, "field-error")} ${this.renderFieldHelp(field)}
    </div></div>`;
  }

  /** A field drawn with the plain HTML controls, when the components of Home Assistant are not defined. */
  private renderFallbackField(field: FieldSpec, layout: TabLayout): TemplateResult {
    const id = `field-${field.key}`;
    const error = this.fieldError(field.key);
    const missing = this.isMissing(field);
    const invalid = error !== undefined || missing;
    const value = shownValue(field, this.values, this.unit);
    const disabled = this.needsMissingCentral(field, layout);
    const describedBy = [`help-${field.key}`, error === undefined ? "" : `error-${field.key}`, missing ? `required-${field.key}` : ""].filter(Boolean).join(" ");
    const errorLine = error === undefined ? undefined : html`<div class="error" id="error-${field.key}" role="alert">${error}</div>`;
    // fallback: the controls below replace ha-selector when it is not defined (an old version of Home Assistant, or out of it).
    if (field.kind === "boolean") {
      return html`<div class=${this.fieldClass(field, "boolean")} data-key=${field.key}><div class="label-band"></div><div class="field-body">
        <input
          type="checkbox"
          id=${id}
          .checked=${disabled ? false : value === true}
          ?disabled=${disabled}
          aria-describedby=${describedBy}
          aria-invalid=${invalid ? "true" : "false"}
          @change=${(event: Event) => this.onFieldChange(field, (event.target as HTMLInputElement).checked)}
        />
        <label class=${missing ? "touch-target missing" : "touch-target"} for=${id}>${this.label(field)}</label>
        ${this.help(field)} ${disabled ? html`<div class="note">${t("config.no_central")}</div>` : undefined} ${errorLine} ${this.renderFieldHelp(field)}
      </div></div>`;
    }
    let control: TemplateResult;
    const onInput = (event: Event) => this.onFieldChange(field, (event.target as HTMLInputElement).value);
    if (field.kind === "select") {
      // The current value is kept when the form does not list it, such as an algorithm whose thermostat plugin was removed.
      const options = selectOptions(field, value);
      control = html`<select id=${id} data-value=${value === null || value === undefined ? "" : String(value)} aria-describedby=${describedBy} aria-invalid=${invalid ? "true" : "false"} @change=${onInput}>
        ${field.required ? undefined : html`<option value="" ?selected=${value === null || value === undefined || value === ""}>${t("config.none")}</option>`}
        ${options.map((option) => html`<option value=${option} ?selected=${option === value}>${this.optionLabel(field, option)}</option>`)}
      </select>`;
    } else if (field.multiple === true) {
      // fallback: one entity per line, when the entity selector of Home Assistant is not defined.
      control = html`<textarea id=${id} placeholder=${t("config.list_hint")} aria-describedby=${describedBy} aria-invalid=${invalid ? "true" : "false"} .value=${formatInput(field, value)} @change=${onInput}></textarea>`;
    } else {
      const numeric = field.kind === "number" || field.kind === "integer";
      const listId = field.kind === "entity" ? `${id}-choices` : undefined;
      // fallback: a plain input with the entities offered in a datalist, when ha-selector is not defined.
      control = html`<input
          type=${numeric ? "number" : "text"}
          id=${id}
          list=${listId ?? ""}
          min=${field.min ?? ""}
          max=${field.max ?? ""}
          step=${numeric ? String(field.step ?? (field.kind === "integer" ? 1 : "any")) : ""}
          aria-describedby=${describedBy}
          aria-invalid=${invalid ? "true" : "false"}
          .value=${formatInput(field, value)}
          @change=${onInput}
        />
        ${listId === undefined ? undefined : html`<datalist id=${listId}>${entityChoices(field, Object.keys(this.hass?.states ?? {})).map((entity) => html`<option value=${entity}></option>`)}</datalist>`}`;
    }
    return html`<div class=${this.fieldClass(field, "")} data-key=${field.key}><div class="label-band"></div><div class="field-body">
      <label for=${id} class=${missing ? "missing" : ""}>${this.label(field)}</label>
      ${control} ${missing ? this.renderRequiredNote(field) : undefined} ${this.help(field)} ${this.renderSuggestion(field)} ${errorLine}
      ${this.renderFieldHelp(field)}
    </div></div>`;
  }

  /** The address of the same section in the general configuration. */
  private centralLink(): string {
    return buildPath({ tab: CORE_TOP_TABS.configuration, entry: centralContributionId(this.statics.definition), rest: [] });
  }

  /**
   * The values that the section takes from the central configuration: a chip "label: value" for each one, the entities by their name,
   * then a link to the same section of the general configuration. Without any central value, the defaults of Versatile Thermostat apply,
   * which the section says unless `defaultsApply` is false, as for a window whose detection needs central values that are missing.
   */
  private renderInherited(fields: readonly FieldSpec[], defaultsApply = true): TemplateResult {
    const link = this.centralLink();
    const empty = fields.every((field) => !isSet(this.centralValues[field.key]));
    return html`<div class="inherited">
      <h3 id="central-values">${t("config.central_values")}</h3>
      ${empty
        ? defaultsApply
          ? html`<p class="note central-defaults">${t("config.central_defaults")}</p>`
          : undefined
        : html`<ul class="chips" aria-labelledby="central-values">
            ${fields.map(
              (field) =>
                html`<li class="chip" data-key=${field.key}>
                  <span class="chip-label">${t("config.chip_label", { label: this.label(field) })}</span>
                  <span class="chip-value">${this.readOnlyValue(field, this.centralValues[field.key])}</span>
                </li>`,
            )}
          </ul>`}
      <a class="central-link touch-target" href=${link} @click=${(event: MouseEvent) => followLink(this, event, link)}>${t("config.edit_central")}</a>
    </div>`;
  }

  /**
   * The option of inheritance, drawn as the switch "Customize for this thermostat": on when the section has its own values, so it writes
   * the opposite of the option of Versatile Thermostat. Without a central configuration, it is on and disabled, with an explanation.
   */
  private renderCustomize(key: string, ha: boolean): TemplateResult {
    const disabled = !this.hasCentral;
    const on = disabled || this.values[key] === false;
    const label = t("config.customize");
    const error = this.fieldError(key);
    const toggle = (event: Event) => this.propose({ [key]: !(event.target as HTMLInputElement).checked });
    const control =
      ha && isDefined("ha-switch")
        ? html`<ha-switch id="customize-${key}" .checked=${on} .disabled=${disabled} aria-label=${label} @change=${toggle}></ha-switch>`
        : // fallback: a checkbox, when ha-switch is not defined.
          html`<input type="checkbox" id="customize-${key}" .checked=${on} ?disabled=${disabled} @change=${toggle} />`;
    return html`<div class="customize" data-key=${key}>
      <label class="switch touch-target"><span>${label}</span>${control}</label>
      ${disabled ? html`<div class="note">${t("config.no_central")}</div>` : undefined}
      ${error === undefined ? undefined : renderAlert("error", error, "field-error")}
    </div>`;
  }

  /** The method of detection of a window that the page shows, for the window of a thermostat; undefined elsewhere. */
  private shownWindowMethod(): WindowMethod | undefined {
    if (this.statics.definition.tab !== "window" || this.statics.kind !== "thermostat") {
      return undefined;
    }
    return windowMethodOf(this.values, this.centralValues, this.picked);
  }

  /**
   * The user picked a method of detection of a window. The sensor goes away with the drop of the temperature, which gets its thresholds;
   * the own thresholds go away with the sensor. The values that come from the central configuration are not touched.
   */
  private pickWindowMethod(value: unknown): void {
    if (value !== "sensor" && value !== "drop") {
      return;
    }
    this.picked = value;
    const inherited = this.inherits(this.layout());
    const changes: Record<string, unknown> = {};
    if (value === "drop") {
      if (isSet(this.values["window_sensor_entity_id"])) {
        changes["window_sensor_entity_id"] = null;
      }
      for (const field of inherited ? [] : fieldsOf(WINDOW_DROP_SCHEMA).filter((candidate) => WINDOW_METHOD_KEYS.drop.includes(candidate.key))) {
        if (!isSet(this.values[field.key])) {
          changes[field.key] = defaultOf(field, this.unit);
        }
      }
    } else if (!inherited) {
      for (const key of WINDOW_METHOD_KEYS.drop.filter((candidate) => isSet(this.values[candidate]))) {
        changes[key] = null;
      }
    }
    if (Object.keys(changes).length > 0) {
      this.propose(changes);
    }
  }

  /**
   * The warning of a thermostat that uses the central configuration of the window while it lacks what the method of detection needs:
   * the detection is not active, and only the general configuration can give these values, so they are not missing in this section.
   */
  private renderCentralWindowGaps(method: WindowMethod): TemplateResult {
    const link = this.centralLink();
    return renderAlert(
      "warning",
      html`${this.text(`window_central_incomplete.${method}`)}
        <a class="central-link" href=${link} @click=${(event: MouseEvent) => followLink(this, event, link)}>${t("config.edit_central")}</a>`,
      "central-incomplete",
    );
  }

  /** The choice of the method of detection of a window: a group of buttons, one of which is chosen. */
  private renderWindowMethod(method: WindowMethod, ha: boolean): TemplateResult {
    const question = this.text("window_method.question");
    const methods: readonly WindowMethod[] = ["sensor", "drop"];
    if (ha) {
      const selector = { select: { mode: "box", options: methods.map((value) => ({ value, label: this.text(`window_method.${value}`) })) } };
      return html`<div class="method wide" role="radiogroup" aria-label=${question}>
        <ha-selector
          .hass=${this.hass}
          .selector=${selector}
          .value=${method}
          .label=${question}
          .required=${true}
          @value-changed=${(event: ValueChanged) => {
            event.stopPropagation();
            this.pickWindowMethod(event.detail.value);
          }}
        ></ha-selector>
      </div>`;
    }
    // fallback: radio buttons in a group, when ha-selector is not defined.
    return html`<fieldset class="method wide" role="radiogroup">
      <legend>${question}</legend>
      ${methods.map(
        (value) =>
          html`<label class="touch-target"
            ><input type="radio" name="window-method" value=${value} .checked=${value === method} @change=${() => this.pickWindowMethod(value)} />
            ${this.text(`window_method.${value}`)}</label
          >`,
      )}
    </fieldset>`;
  }

  /** The label of a row of the table: the name of its preset in the catalog, or the name that Versatile Thermostat gave when the catalog has none. */
  private presetRowLabel(id: string): string {
    const key = `preset.${id}_temp`;
    return key in this.statics.translations.english ? this.text(key) : id;
  }

  /** Read what the user typed in a cell: a valid temperature goes to the draft, an invalid one stays in the cell and is explained under the table. */
  private onPresetInput(cell: PresetCell, event: Event): void {
    const input = event.target as HTMLInputElement;
    const name = cell.data.preset;
    const others = Object.fromEntries(Object.entries(this.presetInvalid).filter(([key]) => key !== name));
    const parsed = input.value === "" && input.validity.badInput ? { error: "not_a_number" as const } : parseTemperature(input.value, cell.data);
    if ("value" in parsed) {
      this.presetInvalid = others;
      this.propose({ [`${PRESET_PREFIX}${name}`]: parsed.value });
    } else if (parsed.error === "empty") {
      // An empty cell has no temperature to propose: it shows the temperature of the draft again.
      this.presetInvalid = others;
      input.value = cell.value === null ? "" : String(cell.value);
    } else {
      const message = parsed.error === "not_a_number" ? t("config.presets_table.not_a_number") : t("config.presets_table.out_of_range", { min: cell.data.min ?? "−∞", max: cell.data.max ?? "∞" });
      this.presetInvalid = { ...others, [name]: { text: input.value, message } };
    }
  }

  /** A cell of the table that has a preset entity. */
  private renderPresetCell(cell: PresetCell, label: string, column: string, readOnly: boolean): TemplateResult {
    const name = cell.data.preset;
    const unit = cell.data.unit ?? "";
    if (readOnly) {
      return html`<td data-label=${column}>${cell.value === null ? "—" : `${cell.value} ${unit}`}</td>`;
    }
    const invalid = this.presetInvalid[name];
    const changed = cell.value !== cell.data.value;
    const shown = invalid?.text ?? (cell.value === null ? "" : String(cell.value));
    // Exception to the rule "a component of Home Assistant first": the cells of the table of the presets are not `ha-selector` (number).
    // Its floating label, its margins and its minimum width are made for a form, so four columns do not fit on a card and every label
    // would repeat the heading of the table. The cell is a compact input that takes the limits and the step of the entity, and its
    // colors come from the theme of Home Assistant.
    return html`<td class=${changed ? "changed" : ""} data-key=${`${PRESET_PREFIX}${name}`} data-label=${column}>
      <input
        type="number"
        inputmode="decimal"
        id="preset-${name}"
        min=${cell.data.min ?? ""}
        max=${cell.data.max ?? ""}
        step=${cell.data.step ?? "any"}
        aria-label=${label}
        aria-describedby="preset-unit-${name}"
        aria-invalid=${invalid !== undefined || this.fieldError(name) !== undefined ? "true" : "false"}
        .value=${shown}
        @change=${(event: Event) => this.onPresetInput(cell, event)}
      />
      <span class="unit" id="preset-unit-${name}">${unit}</span>
      ${changed ? html`<span class="dot" aria-hidden="true"></span><span class="visually-hidden">${t("config.presets_table.unsaved")}</span>` : undefined}
    </td>`;
  }

  private renderPresets(layout: TabLayout): TemplateResult {
    const inherited = this.statics.kind === "thermostat" && this.inherits(layout);
    const data = inherited ? this.centralPresetData : this.presetData;
    if (data === undefined) {
      return renderProgress(t("config.loading"));
    }
    if (!inherited && data.length === 0) {
      return html`<p class="note">${t("config.presets_after_save")}</p>`;
    }
    // An inherited table shows the central temperatures: the draft of the thermostat has none of its own.
    const values = inherited ? Object.fromEntries(Object.entries(this.values).filter(([key]) => !key.startsWith(PRESET_PREFIX))) : this.values;
    const grid = buildPresetGrid(data, values, this.statics.kind === "central", PRESET_PREFIX);
    const columnLabel = (situation: Situation): string => t(`config.presets_table.${situation}` as const);
    const cellLabel = (row: string, situation: Situation): string => `${this.presetRowLabel(row)}, ${columnLabel(situation)}`;
    const problems = grid.rows.flatMap((row) =>
      grid.columns.flatMap((situation) => {
        const cell = row.cells[situation];
        const message = cell === undefined ? undefined : (this.presetInvalid[cell.data.preset]?.message ?? this.fieldError(cell.data.preset));
        return message === undefined ? [] : [`${cellLabel(row.id, situation)}: ${message}`];
      }),
    );
    const warnings = presetOrderWarnings(grid).map((warning) =>
      t(warning.cooling ? "config.presets_table.warning_cool" : "config.presets_table.warning_heat", { column: columnLabel(warning.situation), first: this.presetRowLabel(warning.first), second: this.presetRowLabel(warning.second) }),
    );
    const link = buildPath({ tab: CORE_TOP_TABS.configuration, entry: centralContributionId(this.statics.definition), rest: [] });
    return html`${inherited ? html`<h3>${t("config.central_values")}</h3>` : undefined}
      <div class="preset-table">
        <table>
          <caption class="visually-hidden">${t("config.presets_table.label")}</caption>
          <thead>
            <tr>
              <th scope="col">${t("config.presets_table.preset")}</th>
              ${grid.columns.map((situation) => html`<th scope="col">${columnLabel(situation)}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${grid.rows.map(
              (row) => html`<tr>
                <th scope="row">${this.presetRowLabel(row.id)}</th>
                ${grid.columns.map((situation) => {
                  const cell = row.cells[situation];
                  return cell === undefined ? html`<td class="empty" data-label=${columnLabel(situation)}>—</td>` : this.renderPresetCell(cell, cellLabel(row.id, situation), columnLabel(situation), inherited);
                })}
              </tr>`,
            )}
          </tbody>
        </table>
      </div>
      ${grid.emptyColumns.length > 0 && !inherited ? html`<p class="note">${t("config.presets_table.columns_after_save")}</p>` : undefined}
      ${warnings.map((warning) => renderAlert("warning", warning, "order-warning"))} ${problems.map((problem) => renderAlert("error", problem, "field-error"))}
      ${inherited ? html`<p><a class="touch-target" href=${link} @click=${(event: MouseEvent) => followLink(this, event, link)}>${t("config.presets_table.central_link")}</a></p>` : undefined}`;
  }

  protected override updated(): void {
    // The options of a list exist once the list is drawn, so its value is set after: an attribute selected is not enough everywhere.
    for (const select of this.renderRoot.querySelectorAll<HTMLSelectElement>("select[data-value]")) {
      select.value = select.dataset["value"] ?? "";
    }
  }

  /**
   * Fields in the grid of the section, each one by its key, so that an open help stays with its field. With `tiles`, the diagram of a group
   * of fields follows the last field of the group.
   */
  private renderFields(fields: readonly FieldSpec[], layout: TabLayout, ha: boolean, tiles = false): TemplateResult | undefined {
    if (fields.length === 0) {
      return undefined;
    }
    const items: { readonly key: string; readonly draw: () => TemplateResult | undefined }[] = [];
    fields.forEach((field, index) => {
      items.push({ key: field.key, draw: () => this.renderField(field, layout, ha) });
      const group = tiles ? groupOfField(field.key) : undefined;
      if (group !== undefined && !fields.slice(index + 1).some((next) => group.keys.includes(next.key))) {
        items.push({ key: `diagram:${group.diagram}`, draw: () => this.renderDiagramTile(group.diagram) });
      }
    });
    return html`<div class="fields" @focusin=${this.onFocusIn}>${repeat(items, (item) => item.key, (item) => item.draw())}</div>`;
  }

  /**
   * The panel of estimation of the tab, for a thermostat: TPI, the window or the safety (advanced tab). It is closed at first, and its
   * content, which reads the history, exists only while it is open.
   */
  private renderInsights(ha: boolean): TemplateResult | undefined {
    const tag = { tpi: "vtherm-insight-tpi", window: "vtherm-insight-window", advanced: "vtherm-insight-safety" }[this.statics.definition.tab as string];
    if (tag === undefined || this.statics.kind !== "thermostat") {
      return undefined;
    }
    const content = this.insightOpen
      ? html`<div class="insight">${this.renderInsightPanel(tag)}</div>`
      : undefined;
    const title = this.text("insight.title");
    if (ha && isDefined("ha-expansion-panel")) {
      return html`<ha-expansion-panel
        class="insights"
        outlined
        .header=${title}
        @expanded-will-change=${(event: CustomEvent<{ expanded: boolean }>) => {
          // The panel measures its content before it opens, animates its height, and frees it at the end of the animation. The content
          // must exist before that measure, and the panel keeps its own state (no binding of `expanded`): otherwise the height does not
          // animate, stays fixed, and the content that the history adds later overflows the card.
          if (event.detail.expanded) {
            this.insightOpen = true;
          }
        }}
        @expanded-changed=${(event: CustomEvent<{ expanded: boolean }>) => (this.insightOpen = event.detail.expanded)}
        >${content}</ha-expansion-panel
      >`;
    }
    // fallback: a disclosure of HTML, when ha-expansion-panel is not defined.
    return html`<details class="insights" ?open=${this.insightOpen} @toggle=${(event: Event) => (this.insightOpen = (event.target as HTMLDetailsElement).open)}>
      <summary class="touch-target">${title}</summary>${content}
    </details>`;
  }

  private renderInsightPanel(tag: string): TemplateResult {
    const props = { hass: this.hass, values: this.values, centralValues: this.centralValues, thermostatId: this.thermostatId, creating: this.thermostatId === NEW_THERMOSTAT, text: this.text, narrow: this.narrow };
    if (tag === "vtherm-insight-tpi") {
      return html`<vtherm-insight-tpi .hass=${props.hass} .values=${props.values} .centralValues=${props.centralValues} .thermostatId=${props.thermostatId} .creating=${props.creating} .text=${props.text} .narrow=${props.narrow}></vtherm-insight-tpi>`;
    }
    if (tag === "vtherm-insight-window") {
      return html`<vtherm-insight-window .hass=${props.hass} .values=${props.values} .centralValues=${props.centralValues} .thermostatId=${props.thermostatId} .creating=${props.creating} .text=${props.text} .narrow=${props.narrow}></vtherm-insight-window>`;
    }
    return html`<vtherm-insight-safety .hass=${props.hass} .values=${props.values} .centralValues=${props.centralValues} .thermostatId=${props.thermostatId} .creating=${props.creating} .text=${props.text} .narrow=${props.narrow}></vtherm-insight-safety>`;
  }

  /**
   * A field as the tab shows it. The regulation threshold of a thermostat that drives valves is a percent of opening, and a temperature
   * otherwise: its unit says which.
   */
  private shownField(field: FieldSpec): FieldSpec {
    if (field.key !== "auto_regulation_dtemp" || this.statics.kind !== "thermostat") {
      return field;
    }
    return { ...field, unit: drivesValve(this.values) ? "%" : (this.unit ?? "°") };
  }

  /** The fields of a tab with the fields that it borrows from another step of the flow, each after the field that it follows. */
  private withBorrowed(fields: readonly FieldSpec[]): FieldSpec[] {
    const { definition, kind } = this.statics;
    const result = [...fields];
    if (kind !== "thermostat") {
      return result;
    }
    for (const field of borrowedFieldsOf(definition).map((candidate) => this.shownField(candidate))) {
      const after = definition.borrowed?.find((borrowed) => borrowed.key === field.key)?.after;
      const index = after === undefined ? -1 : result.findIndex((candidate) => candidate.key === after);
      result.splice(index + 1, 0, field);
    }
    return result;
  }

  /** The valve of a card: the underlying of a thermostat over a valve, or the opening entity of the card over a climate. */
  private valveOf(index: number): string | undefined {
    if (thermostatTypeOf(this.values) === "thermostat_over_valve") {
      return underlyingsOf(this.values)[index];
    }
    return entitiesByUnderlying(this.values["opening_degree_entity_ids"], 0)[index] ?? undefined;
  }

  /** The largest opening of the valve of a card, from its entity, 100 when it is unknown: the default of the maximum opening. */
  private valveMax(index: number): number {
    const valve = this.valveOf(index);
    const max = Number(valve === undefined ? undefined : this.hass?.states[valve]?.attributes["max"]);
    return Number.isFinite(max) && max > 0 ? max : 100;
  }

  /** The default of an empty opening of each card, as Versatile Thermostat applies it. */
  private openingDefaults(entry: PerDeviceKey, cards: number): number[] {
    return Array.from({ length: cards }, (_, index) => (entry.openingDefault === "max" ? this.valveMax(index) : 0));
  }

  /** A text of a value of a card. The entity of the synchronization says what it is for: a calibration offset, or a temperature. */
  private cardText(prefix: "label" | "hint", field: FieldSpec): string | undefined {
    if (field.key === "sync_entity_ids") {
      const key = `device.sync_entity_ids.${this.values["sync_with_calibration"] === false ? "temperature" : "calibration"}.${prefix}`;
      if (key in this.statics.translations.english) {
        return this.text(key);
      }
    }
    return prefix === "label" ? this.label(field) : this.helpText(field);
  }

  /** Propose new values for the cards: each value is written back in the format of Versatile Thermostat. */
  private proposeCards(group: PerDeviceGroup, index: number, update: (entry: PerDeviceKey) => string | null | number | undefined | typeof SKIP): void {
    const count = underlyingsOf(this.values).length;
    const changes: Record<string, unknown> = {};
    for (const entry of group.keys) {
      const value = update(entry);
      if (value === SKIP) {
        continue;
      }
      let before: unknown;
      let after: unknown;
      if (entry.kind === "entity") {
        const entities = entitiesByUnderlying(this.values[entry.key], count);
        before = storedEntities([...entities], count);
        while (entities.length <= index) {
          entities.push(null);
        }
        entities[index] = typeof value === "string" && value.trim() !== "" ? value.trim() : null;
        after = storedEntities(entities, count);
      } else {
        const openings = degreesByUnderlying(this.values[entry.key], count);
        if (openings === undefined) {
          continue;
        }
        before = storedDegrees([...openings], this.openingDefaults(entry, openings.length));
        while (openings.length <= index) {
          openings.push(undefined);
        }
        openings[index] = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : undefined;
        after = storedDegrees(openings, this.openingDefaults(entry, openings.length));
      }
      // A value that the change leaves as it is, such as a list that the cleared card did not hold, is not proposed.
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        changes[entry.key] = after;
      }
    }
    if (Object.keys(changes).length > 0) {
      this.propose(changes);
    }
  }

  /** The control of an entity of a card: the entity picker of Home Assistant for one entity, or a plain input. */
  private renderCardEntity(group: PerDeviceGroup, entry: PerDeviceKey, field: FieldSpec, index: number, value: string | null, missing: boolean, ha: boolean): TemplateResult {
    const label = this.cardText("label", field) ?? field.key;
    const id = `card-${field.key}-${index}`;
    const set = (entity: unknown) => this.proposeCards(group, index, (candidate) => (candidate.key === entry.key ? String(entity ?? "") : SKIP));
    const control = ha
      ? html`<ha-selector
          aria-invalid=${missing ? "true" : "false"}
          .hass=${this.hass}
          .selector=${selectorOf(definitionOf({ ...field, multiple: false }))}
          .value=${value ?? undefined}
          .label=${label}
          .helper=${this.cardText("hint", field)}
          .required=${entry.rule === "required"}
          @value-changed=${(event: ValueChanged) => {
            event.stopPropagation();
            set(event.detail.value);
          }}
        ></ha-selector>`
      : // fallback: a plain input with the entities offered in a datalist, when ha-selector is not defined.
        html`<label for=${id} class=${missing ? "missing" : ""}>${label}</label>
          <input type="text" id=${id} list="${id}-choices" aria-invalid=${missing ? "true" : "false"} .value=${value ?? ""} @change=${(event: Event) => set((event.target as HTMLInputElement).value)} />
          <datalist id="${id}-choices">${entityChoices({ ...field, multiple: false }, Object.keys(this.hass?.states ?? {})).map((entity) => html`<option value=${entity}></option>`)}</datalist>`;
    return html`<div class=${["device-field", missing ? "missing" : ""].filter(Boolean).join(" ")} data-key=${field.key}>
      <div class="device-control">${control}</div>
      ${missing && entry.rule === "required" ? html`<div class="required-note">${t("creation.required")}</div>` : undefined} ${this.renderFieldHelp(field)}
    </div>`;
  }

  /** The control of an opening of a card: an integer in %, from 0 to the largest opening of the valve. */
  private renderCardOpening(group: PerDeviceGroup, entry: PerDeviceKey, field: FieldSpec, index: number, value: number | undefined, ha: boolean): TemplateResult {
    const label = this.cardText("label", field) ?? field.key;
    const id = `card-${field.key}-${index}`;
    const max = entry.openingDefault === "max" ? this.valveMax(index) : 100;
    const set = (opening: unknown) => {
      const number = opening === undefined || opening === null || opening === "" ? undefined : Number(opening);
      this.proposeCards(group, index, (candidate) => (candidate.key === entry.key ? number : SKIP));
    };
    const control = ha
      ? html`<ha-selector
          .hass=${this.hass}
          .selector=${{ number: { min: 0, max, step: 1, mode: "box", unit_of_measurement: "%" } }}
          .value=${value}
          .label=${label}
          .helper=${this.cardText("hint", field)}
          .required=${false}
          @value-changed=${(event: ValueChanged) => {
            event.stopPropagation();
            set(event.detail.value);
          }}
        ></ha-selector>`
      : // fallback: a plain number input, when ha-selector is not defined.
        html`<label for=${id}>${label}</label>
          <input type="number" id=${id} min="0" max=${max} step="1" .value=${value === undefined ? "" : String(value)} @change=${(event: Event) => set((event.target as HTMLInputElement).value)} />`;
    return html`<div class="device-field" data-key=${field.key}>
      <div class="device-control">${control}</div>
      ${this.renderFieldHelp(field)}
    </div>`;
  }

  /** A stored opening that the cards cannot read, shown as it is in a text field until it is changed. */
  private renderRawOpening(field: FieldSpec, ha: boolean): TemplateResult {
    const label = t("config.per_device.raw", { label: this.label(field) });
    const text = String(this.values[field.key] ?? "");
    const store = (value: string) => this.propose({ [field.key]: value.trim() });
    const id = `raw-${field.key}`;
    return html`<div class="device-field raw" data-key=${field.key}>
      ${ha
        ? this.renderTextSelector(label, text, store)
        : // fallback: a plain text input, when ha-selector is not defined.
          html`<label for=${id}>${label}</label><input type="text" id=${id} .value=${text} @change=${(event: Event) => store((event.target as HTMLInputElement).value)} />`}
      <div class="note">${t("config.per_device.raw_note")}</div>
    </div>`;
  }

  /** The valve curve of a card: its own openings, with the settings that every valve shares. */
  private renderCardDiagram(index: number, minimum: number | undefined, maximum: number | undefined, readable: { min: boolean; max: boolean }): TemplateResult {
    const values = {
      ...this.effective,
      ...(readable.min ? { min_opening_degrees: minimum ?? 0 } : {}),
      ...(readable.max ? { max_opening_degrees: maximum ?? this.valveMax(index) } : {}),
    };
    const focus = this.highlightFor("valve_curve", undefined);
    return html`<div class="diagram-tile" data-diagram="valve_curve">${renderDiagram("valve_curve", { values, ...(focus === undefined ? {} : { focus }), format: diagramFormat })}</div>`;
  }

  /**
   * The values per device of a tab: one card per underlying, titled with the device, with its entities, its openings and the curve of its
   * valve. A stored value that the cards cannot read is shown as it is, and a stored value beyond the devices gets a card of its own.
   */
  private renderPerDevice(group: PerDeviceGroup, specs: ReadonlyMap<string, FieldSpec>, ha: boolean, countError: string | undefined): TemplateResult {
    const underlyings = underlyingsOf(this.values);
    const count = underlyings.length;
    const entries = group.keys.filter((entry) => specs.has(entry.key));
    const entities = new Map(entries.filter((entry) => entry.kind === "entity").map((entry) => [entry.key, entitiesByUnderlying(this.values[entry.key], count)]));
    const openings = new Map(entries.filter((entry) => entry.kind === "opening").map((entry) => [entry.key, degreesByUnderlying(this.values[entry.key], count)]));
    const raw = entries.filter((entry) => entry.kind === "opening" && openings.get(entry.key) === undefined);
    const cards = Math.max(count, ...[...entities.values(), ...[...openings.values()].map((list) => list ?? [])].map((list) => list.length));
    const partly = entries.filter((entry) => entry.rule === "all_or_none" && isPartlySet(this.values[entry.key], count));
    const withDiagram = entries.some((entry) => entry.kind === "opening");
    const errors = entries.flatMap((entry) => {
      const message = this.fieldError(entry.key);
      return message === undefined ? [] : [`${this.label(specs.get(entry.key) as FieldSpec)}: ${message}`];
    });
    const card = (index: number): TemplateResult => {
      const entity = underlyings[index];
      const extra = index >= count;
      const title = extra ? t("config.per_device.extra", { index: index + 1 }) : this.renderEntity(entity as string, true);
      const fields = entries.flatMap((entry) => {
        const field = specs.get(entry.key) as FieldSpec;
        if (entry.kind === "entity") {
          const list = entities.get(entry.key) ?? [];
          const value = list[index] ?? null;
          const someSet = list.slice(0, count).some((item) => item !== null);
          const missing =
            !extra &&
            value === null &&
            ((entry.rule === "required" && (this.missing.includes(entry.key) || someSet || this.errors[entry.key] !== undefined || countError !== undefined)) || partly.includes(entry));
          return [this.renderCardEntity(group, entry, field, index, value, missing, ha)];
        }
        const list = openings.get(entry.key);
        return list === undefined ? [] : [this.renderCardOpening(group, entry, field, index, list[index], ha)];
      });
      const minimum = openings.get("min_opening_degrees");
      const maximum = openings.get("max_opening_degrees");
      const diagram = withDiagram ? this.renderCardDiagram(index, minimum?.[index], maximum?.[index], { min: minimum !== undefined, max: maximum !== undefined }) : undefined;
      return html`<section class=${["device-card", extra ? "extra" : ""].filter(Boolean).join(" ")} data-index=${index} aria-label=${extra ? title : this.entityName(entity as string, true)}>
        <div class="device-title">${title}</div>
        ${extra ? html`<div class="note">${t("config.per_device.extra_note")}</div>` : undefined}
        <div class="device-body"><div class="device-fields">${fields}</div>${diagram}</div>
        ${extra ? this.renderButton(t("config.per_device.clear"), () => this.proposeCards(group, index, () => undefined)) : undefined}
      </section>`;
    };
    return html`<div class=${["per-device", withDiagram ? "with-diagram" : ""].filter(Boolean).join(" ")} data-group=${group.tab} @focusin=${this.onFocusIn}>
      ${cards === 0
        ? html`<p class="note no-underlying">${t("config.per_device.no_underlying")}</p>`
        : html`<div class="device-cards">${repeat(
            Array.from({ length: cards }, (_, index) => index),
            (index) => `${index}|${underlyings[index] ?? ""}`,
            (index) => card(index),
          )}</div>`}
      ${raw.map((entry) => this.renderRawOpening(specs.get(entry.key) as FieldSpec, ha))}
      ${partly.map(() => renderAlert("error", t("config.per_device.all_or_none"), "field-error"))}
      ${countError === undefined ? undefined : renderAlert("error", countError, "field-error")} ${errors.map((message) => renderAlert("error", message, "field-error"))}
    </div>`;
  }

  /** The diagrams of the groups of a section that inherits, after its central values. */
  private renderInheritedTiles(fields: readonly FieldSpec[]): TemplateResult | undefined {
    const groups = GROUP_DIAGRAMS.filter((group) => fields.some((field) => group.keys.includes(field.key)));
    return groups.length === 0 ? undefined : html`<div class="fields">${groups.map((group) => this.renderDiagramTile(group.diagram))}</div>`;
  }

  /**
   * The advanced settings of the section, in a panel that is closed, with their number. It opens by itself when one of them is refused,
   * or required without a value.
   */
  private renderAdvanced(fields: readonly FieldSpec[], layout: TabLayout, ha: boolean): TemplateResult | undefined {
    if (fields.length === 0) {
      return undefined;
    }
    const open = fields.some((field) => this.errors[field.key] !== undefined || this.isMissing(field)) || missingRequired(fields, this.values).length > 0;
    const header = t("config.advanced_settings", { count: fields.length });
    const content = this.renderFields(fields, layout, ha);
    if (ha && isDefined("ha-expansion-panel")) {
      return html`<ha-expansion-panel class="advanced" outlined .header=${header} .expanded=${open}>${content}</ha-expansion-panel>`;
    }
    // fallback: a disclosure of HTML, when ha-expansion-panel is not defined.
    return html`<details class="advanced" ?open=${open}><summary class="touch-target">${header}</summary>${content}</details>`;
  }

  protected override render(): TemplateResult {
    const state = haState(this);
    if (state === "waiting") {
      return renderProgress(t("config.waiting"));
    }
    const ha = state === "ready";
    const { definition } = this.statics;
    const layout = this.layout();
    const inherited = this.inherits(layout);
    // The window of a thermostat shows the fields of the method of detection that is chosen.
    const windowMethodShown = this.shownWindowMethod();
    const hidden = windowMethodShown === undefined ? [] : WINDOW_METHOD_KEYS[windowMethodShown === "sensor" ? "drop" : "sensor"];
    const windowGaps = windowMethodShown === undefined ? [] : centralWindowGaps(this.values, this.centralValues, windowMethodShown);
    // The values per device of the tab are drawn in one card per underlying, after the other fields.
    const perDevice = this.statics.kind === "thermostat" ? perDeviceGroupOf(definition.tab, this.values) : undefined;
    const deviceSpecs = new Map((perDevice === undefined ? [] : [...layout.base, ...(layout.specific ?? []), ...(layout.extra ?? [])].flatMap((name) => fieldsOf(name))).map((field) => [field.key, field]));
    const grouped = new Set(perDevice?.keys.map((entry) => entry.key) ?? []);
    const shown = (names: readonly SchemaName[] | undefined): FieldSpec[] =>
      (names ?? [])
        .flatMap((name) => fieldsOf(name))
        .filter((field) => isFieldShown(field, this.values) && !hidden.includes(field.key) && field.key !== layout.inherit && !grouped.has(field.key))
        .map((field) => this.shownField(field));
    const base = this.withBorrowed(shown(layout.base));
    const specific = shown(layout.specific);
    const extra = inherited ? [] : shown(layout.extra);
    const own = [...base, ...(inherited ? [] : specific), ...extra];
    const isCurrent = (field: FieldSpec): boolean => !isAdvanced(field);
    // The diagrams show the values of the section: the central ones of the settings that it inherits.
    this.effective = inherited ? { ...this.values, ...Object.fromEntries(specific.map((field) => [field.key, this.centralValues[field.key]])) } : this.values;
    // The help of a value of a card does not repeat the diagram that the card shows.
    this.tiled = new Set([...own.filter((field) => isCurrent(field) && groupOfField(field.key) !== undefined).map((field) => field.key), ...grouped]);
    const descriptionKey = `description.${definition.tab}`;
    // A wrong number of entities per device is shown under the cards, which show which device misses its entity.
    const countError = perDevice !== undefined && PER_DEVICE_COUNT_ERRORS.has(this.errors["base"] ?? "");
    const baseError = countError ? undefined : this.fieldError("base");
    const title = this.text(`title.${definition.tab}`);
    // A tab with a feature shows its deprecation in the card of the switch of the feature, which the dashboard draws above the tab.
    const deprecation = definition.feature === undefined ? definition.deprecation?.(this.values, this.statics.kind) : undefined;
    // The fields of the section come first, then the option of inheritance and what it gives, then the advanced settings of the section.
    const content = html`${deprecation === undefined ? undefined : renderDeprecation(this, { text: this.text("deprecated.notice"), addon: deprecation.addon })}
    ${descriptionKey in this.statics.translations.english ? html`<p class="description">${this.text(descriptionKey)}</p>` : undefined}
    ${baseError === undefined ? undefined : renderAlert("error", baseError, "base-error")}
    ${windowMethodShown === undefined ? undefined : this.renderWindowMethod(windowMethodShown, ha)}
    ${windowMethodShown === undefined || windowGaps.length === 0 ? undefined : this.renderCentralWindowGaps(windowMethodShown)}
    ${layout.inherit === undefined
      ? this.renderFields(own.filter(isCurrent), layout, ha, true)
      : html`${this.renderFields(base.filter(isCurrent), layout, ha, true)} ${this.renderCustomize(layout.inherit, ha)}
        ${inherited
          ? specific.length === 0
            ? undefined
            : html`${this.renderInherited(specific, windowGaps.length === 0)} ${this.renderInheritedTiles(specific)}`
          : this.renderFields([...specific, ...extra].filter(isCurrent), layout, ha, true)}`}
    ${perDevice === undefined ? undefined : this.renderPerDevice(perDevice, deviceSpecs, ha, countError ? this.fieldError("base") : undefined)}
    ${this.renderAdvanced(own.filter(isAdvanced), layout, ha)} ${this.renderInsights(ha)}
    ${layout.presets === true ? this.renderPresets(layout) : undefined}`;
    const actions = renderCardActions(this.draft, this.language);
    if (ha && isDefined("ha-card")) {
      return html`<ha-card .header=${title}><div class="card-content section-body">${content}</div>${actions}</ha-card>`;
    }
    // fallback: a plain card, when ha-card is not defined.
    return html`<div class="card"><h2>${title}</h2><div class="section-body">${content}</div>${actions}</div>`;
  }
}

/**
 * Define the element of a native tab.
 *
 * @param tag - The tag name of the element.
 * @param definition - The tab.
 * @param kind - The kind of configuration that the element edits.
 * @param translations - The translations of the native plugin.
 */
export function defineNativeTab(tag: string, definition: TabDefinition, kind: ConfigKind, translations: AnyTranslations): void {
  if (customElements.get(tag) !== undefined) {
    return;
  }
  customElements.define(
    tag,
    class extends NativeTabElement {
      static override definition = definition;
      static override kind = kind;
      static override translations = translations;
    },
  );
}
