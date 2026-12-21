import { LitElement, css, html, unsafeCSS } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { styleMap } from "lit/directives/style-map.js";

import { resolveWidgetSize } from "@vtherm/dashboard-sdk";
import type { CentralContext, ConfigValues, Hass, PlacementLineage, PlacedEntry, WidgetSize } from "@vtherm/dashboard-sdk";

import "./contribution-host.ts";
import { defineElement } from "./define.ts";
import { isDefined } from "./ha.ts";
import { buildNativeWidgetPresentation, nativeCardHeading } from "./native-presentation.ts";
import type { NativePresentationCard, NativeWidgetFragment, WidgetPresentationItem } from "./native-presentation.ts";
import { NARROW_QUERY, narrowStyles } from "./narrow-styles.ts";
import { localeOf } from "./overview/format.ts";
import { SURFACE_BACKGROUND, SURFACE_BORDER, SURFACE_RADIUS } from "./surface-styles.ts";

/** The smallest width of a column of the grid of the widgets, in pixels. */
export const WIDGET_MIN_WIDTH = 280;

/** The gap between the cards of the grid, in pixels. */
export const WIDGET_GAP = 16;

/** The height of a row of the grid, in pixels: a card with its heading and one state icon or one value line. */
export const WIDGET_ROW = 120;

/** The padding of the grid around its cards, in pixels. */
const GRID_PADDING = 16;

/** The number of tints of the rotation of the widget blocks. */
export const BLOCK_TONES = 5;

/**
 * The tint of the top border of a widget block: the index of a small stable hash of the contribution identifier, from 1 to
 * `BLOCK_TONES`.
 *
 * The tint follows the identifier and never the position, so reordering, showing or hiding a widget keeps the color of every other
 * block. The hash is the 32-bit FNV-1a of the identifier, which spreads the five tints over the identifiers a plugin usually uses.
 *
 * @param id - The identifier of the contribution.
 */
export function blockTone(id: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) % BLOCK_TONES) + 1;
}

/**
 * The number of columns of the grid: as many columns of at least `WIDGET_MIN_WIDTH` as the width holds, at least one.
 *
 * @param width - The width of the content of the grid, in pixels.
 * @param gap - The gap between two columns, in pixels.
 */
export function gridColumns(width: number, gap: number = WIDGET_GAP): number {
  if (!Number.isFinite(width) || width <= 0) {
    return 1;
  }
  return Math.max(1, Math.floor((width + gap) / (WIDGET_MIN_WIDTH + gap)));
}

/**
 * The value of `grid-column` of a widget: its width reduced to the columns of the grid, so that the grid never gets a column that
 * overflows, or the whole row for `full`.
 *
 * @param size - The size of the widget. Without it, one column.
 * @param columns - The number of columns of the grid.
 */
export function spanOf(size: WidgetSize | undefined, columns: number): string {
  const requested = size?.columns ?? 1;
  if (requested === "full") {
    return "1 / -1";
  }
  return `span ${Math.max(1, Math.min(requested, Math.floor(columns)))}`;
}

/**
 * The value of `grid-row` of a widget: the rows of the grid that it spans, one when it declares none. A row is at least
 * `--vtherm-widget-row` high and grows when a card is higher, so a card is never clipped.
 *
 * @param rows - The rows that the widget declares.
 */
export function rowSpanOf(rows: WidgetSize["rows"]): string {
  return `span ${rows ?? 1}`;
}

/**
 * A grid of widgets: the contributions of the hook `global_widget` or `thermostat_widget`, each shown in a card with its properties.
 *
 * The grid measures its width to know its number of columns, and gives each card the width of its `size`, reduced to the grid, and the
 * rows of its `size`: rows of `--vtherm-widget-row`, which grow when a card is higher. A card of one row that follows a card of two rows
 * fills the cell beside its second row, so the small cards stack. The cards follow the order of the placements: the grid never moves a
 * card to fill a hole (no `grid-auto-flow: dense`), so the order of reading and of the keyboard is the order of the placements. On a
 * narrow screen, every card takes one column and keeps its rows.
 */
export class VThermWidgets extends LitElement {
  static override properties = {
    entries: { attribute: false },
    lineage: { attribute: false },
    hass: { attribute: false },
    thermostatId: { type: String },
    central: { attribute: false },
    values: { attribute: false },
    centralValues: { attribute: false },
    narrow: { type: Boolean },
    language: { type: String },
    columns: { state: true },
  };

  static override styles = [
    narrowStyles,
    css`
      :host {
        --vtherm-widget-row: ${WIDGET_ROW}px;
        --vtherm-widget-gap: ${WIDGET_GAP}px;
        /* The number of columns, which the grid sets on itself once it has measured its width. */
        --vtherm-widget-columns: 1;
        display: grid;
        grid-template-columns: repeat(var(--vtherm-widget-columns, 1), minmax(0, 1fr));
        /* Rows of a fixed unit, which a card spans by its rows: the small cards stack beside a taller one. A row grows when a card is
           higher than its rows, so nothing is clipped. */
        grid-auto-rows: minmax(var(--vtherm-widget-row), auto);
        grid-auto-flow: row;
        gap: var(--vtherm-widget-gap);
        padding: ${GRID_PADDING}px;
        min-width: 0;
      }
      .widget {
        display: block;
        min-width: 0;
        overflow: hidden;
        box-sizing: border-box;
        color: var(--primary-text-color);
        background-color: ${unsafeCSS(SURFACE_BACKGROUND)};
        border: ${unsafeCSS(SURFACE_BORDER)};
        border-radius: ${unsafeCSS(SURFACE_RADIUS)};
      }
      /* Every block carries a 3 px colored top border, from the rotation of five pastel tints: the grid reads as a family of distinct
         cards. The tint decorates the block; its heading names it, so the color never carries the meaning alone. */
      .widget {
        border-top-width: 3px;
      }
      .native-card {
        display: block;
        box-sizing: border-box;
        min-width: 0;
        padding: 16px;
      }
      .native-card h3 {
        margin: 0 0 6px;
        font-size: 1rem;
        font-weight: 600;
        line-height: 1.3;
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }
      .native-fragments {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }
      .native-fragments > vtherm-contribution {
        display: block;
        min-width: 0;
      }
      .widget[data-tone="1"] {
        border-top-color: var(--vtherm-block-1-ink);
      }
      .widget[data-tone="2"] {
        border-top-color: var(--vtherm-block-2-ink);
      }
      .widget[data-tone="3"] {
        border-top-color: var(--vtherm-block-3-ink);
      }
      .widget[data-tone="4"] {
        border-top-color: var(--vtherm-block-4-ink);
      }
      .widget[data-tone="5"] {
        border-top-color: var(--vtherm-block-5-ink);
      }
      @media ${unsafeCSS(NARROW_QUERY)} {
        :host {
          grid-template-columns: minmax(0, 1fr);
        }
        .widget {
          grid-column: 1 / -1 !important;
        }
      }
    `,
  ];

  /** The widgets to show, in order. */
  declare entries: readonly PlacedEntry[];
  /** All resolved widget slots, when the parent has access to the placement engine. */
  declare lineage: readonly PlacementLineage[] | undefined;

  /** The state of Home Assistant, given to every widget. */
  declare hass: Hass | undefined;

  /** The thermostat of a thermostat widget. */
  declare thermostatId: string;

  /** The central configuration, given to the widgets of the Overview page. Undefined for the widgets of a thermostat, or without one. */
  declare central: CentralContext | undefined;

  /**
   * The values of the configuration of the thermostat and of the central configuration, given to the widgets of a thermostat: the native
   * widgets read in them what Versatile Thermostat does not publish, such as the outdoor sensor. Undefined for the Overview page.
   */
  declare values: ConfigValues | undefined;
  declare centralValues: ConfigValues | undefined;

  /** Whether the screen is narrow: every card takes one column, and the widgets are told. */
  declare narrow: boolean;

  /** Changes with the language of the user, given to every widget so that it draws its texts again. */
  declare language: string;

  /** The number of columns that the measured width holds. */
  declare columns: number;

  private resizeObserver: ResizeObserver | undefined;

  constructor() {
    super();
    this.entries = [];
    this.lineage = undefined;
    this.hass = undefined;
    this.thermostatId = "";
    this.central = undefined;
    this.values = undefined;
    this.centralValues = undefined;
    this.narrow = false;
    this.language = "";
    this.columns = 1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver((records) => {
        const width = records[0]?.contentRect.width;
        if (width !== undefined) {
          this.columns = gridColumns(width);
        }
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    super.disconnectedCallback();
  }

  protected override firstUpdated(): void {
    // Without ResizeObserver, the width is measured once.
    if (this.resizeObserver === undefined) {
      this.columns = gridColumns(this.getBoundingClientRect().width - 2 * GRID_PADDING);
    }
  }

  /** The columns of the grid: one on a narrow screen. */
  get gridColumns(): number {
    return this.narrow ? 1 : this.columns;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("columns") || changed.has("narrow")) {
      this.style.setProperty("--vtherm-widget-columns", String(this.gridColumns));
    }
  }

  protected override render(): TemplateResult {
    const props = {
      hass: this.hass,
      narrow: this.narrow,
      ...(this.language === "" ? {} : { language: this.language }),
      ...(this.thermostatId === "" ? {} : { thermostatId: this.thermostatId }),
      ...(this.central === undefined ? {} : { central: this.central }),
      ...(this.thermostatId === "" || this.values === undefined ? {} : { values: this.values, centralValues: this.centralValues ?? {} }),
    };
    const items: readonly WidgetPresentationItem[] =
      this.lineage === undefined
        ? this.entries.map((entry) => ({ kind: "entry", entry }))
        : buildNativeWidgetPresentation(this.lineage, this.entries);
    const card = isDefined("ha-card");
    return html`${items.map((item) => {
      if (item.kind === "native-card") {
        return this.renderNativeCard(item, card, props);
      }
      return this.renderEntry(item.entry, item.presentation, card, props);
    })}`;
  }

  private renderNativeCard(item: NativePresentationCard, card: boolean, props: Record<string, unknown>): TemplateResult {
    const style = styleMap({ gridColumn: spanOf(undefined, this.gridColumns), gridRow: rowSpanOf(undefined) });
    const fragments = item.fragments.map(({ entry, kind }) => this.renderContribution(entry, kind, props));
    const heading = nativeCardHeading(item.id, localeOf(this.hass));
    const content = html`<section class="native-card">
      <h3>${heading}</h3>
      <div class="native-fragments">${fragments}</div>
    </section>`;
    const tone = blockTone(item.id);
    return card
      ? html`<ha-card class="widget" data-widget=${`native:${item.id}`} data-tone=${tone} style=${style}>${content}</ha-card>`
      : html`<div class="widget" data-widget=${`native:${item.id}`} data-tone=${tone} style=${style}>${content}</div>`;
  }

  private renderEntry(entry: PlacedEntry, presentation: string | undefined, card: boolean, props: Record<string, unknown>): TemplateResult {
    const declared = (entry.contribution as { size?: WidgetSize }).size;
    const size = entry.size ?? resolveWidgetSize(declared);
    const style = styleMap({ gridColumn: spanOf(size, this.gridColumns), gridRow: rowSpanOf(size.rows) });
    const content = this.renderContribution(entry, presentation, props);
    const tone = blockTone(entry.id);
    return card
      ? html`<ha-card class="widget" data-widget=${entry.id} data-tone=${tone} style=${style}>${content}</ha-card>`
      : html`<div class="widget" data-widget=${entry.id} data-tone=${tone} style=${style}>${content}</div>`;
  }

  private renderContribution(entry: PlacedEntry, presentation: NativeWidgetFragment | string | undefined, props: Record<string, unknown>): TemplateResult {
    const contribution = entry.contribution as { component: string };
    const widgetProps = presentation === undefined ? props : { ...props, presentation };
    return html`<vtherm-contribution .tag=${contribution.component} .contributionId=${entry.id} .props=${widgetProps}></vtherm-contribution>`;
  }
}

defineElement("vtherm-widgets", VThermWidgets);
