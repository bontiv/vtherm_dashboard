import type { CentralContext, ConfigValues, Hass } from "@vtherm/dashboard-sdk";
import { LitElement, css, html } from "lit";
import type { TemplateResult } from "lit";

import "../components/plugin-status-page.ts";
import "../components/widgets-page.ts";
import "../dev/dev-plugins-page.ts";
import { requestCentralCreation } from "../components/events.ts";
import { t } from "../shell-translations.ts";
import { narrowStyles } from "../components/narrow-styles.ts";
import { isDefined } from "../components/ha.ts";
import { APPEARANCES, APPEARANCE_CONTROL_LABEL, APPEARANCE_SELECT_EVENT, DEFAULT_APPEARANCE, DEFAULT_HVAC_ANIMATIONS, HVAC_ANIMATIONS_SELECT_EVENT, appearanceKey } from "../components/appearance.ts";
import type { Appearance } from "../components/appearance.ts";

/**
 * The page Overview of the Dashboard tab: the widgets of the plugins, with the central configuration that the panel gives. When no widget
 * is visible (no thermostat, no central configuration), a message says so instead of a blank page.
 */
export class CoreOverviewPage extends LitElement {
  static override properties = { hass: { attribute: false }, central: { attribute: false }, narrow: { type: Boolean }, language: { type: String } };
  declare hass: Hass | undefined;
  declare central: CentralContext | undefined;
  declare narrow: boolean;
  declare language: string;
  constructor() {
    super();
    this.narrow = false;
    this.language = "";
  }
  protected override render(): TemplateResult {
    return html`<vtherm-widgets-page
      .hook=${"global_widget"}
      .hass=${this.hass}
      .central=${this.central}
      .narrow=${this.narrow}
      .language=${this.language}
      .emptyMessage=${t("overview.empty")}
    ></vtherm-widgets-page>`;
  }
}

/** The overview of a thermostat: its type, then the widgets of the plugins for the thermostat. */
export class CoreThermostatOverviewPage extends LitElement {
  static override properties = { hass: { attribute: false }, thermostatId: { type: String }, values: { attribute: false }, centralValues: { attribute: false }, narrow: { type: Boolean }, language: { type: String } };
  static override styles = [
    narrowStyles,
    css`
    :host {
      display: block;
    }
    .summary {
      padding: 16px 16px 0;
      color: var(--secondary-text-color);
    }
  `,
  ];
  declare hass: Hass | undefined;
  declare thermostatId: string;
  declare values: ConfigValues;
  declare centralValues: ConfigValues;
  declare narrow: boolean;
  declare language: string;
  constructor() {
    super();
    this.thermostatId = "";
    this.values = {};
    this.centralValues = {};
    this.narrow = false;
    this.language = "";
  }
  protected override render(): TemplateResult {
    const type = String(this.values["thermostat_type"] ?? "").replace("thermostat_", "");
    return html`${type === "" ? undefined : html`<div class="summary">${t("overview.type", { type: (t as (key: string) => string)(`shell.thermostats.type.${type}`) })}</div>`}
      <vtherm-widgets-page
        .hook=${"thermostat_widget"}
        .hass=${this.hass}
        .thermostatId=${this.thermostatId}
        .thermostatType=${type}
        .values=${this.values}
        .centralValues=${this.centralValues}
        .narrow=${this.narrow}
        .language=${this.language}
      ></vtherm-widgets-page>`;
  }
}

/** The page "Plugins" of the configuration: the status of the plugins. */
export class CorePluginsPage extends LitElement {
  static override properties = { language: { type: String } };
  declare language: string;
  constructor() {
    super();
    this.language = "";
  }
  protected override render(): TemplateResult {
    return html`<vtherm-plugin-status-page .language=${this.language}></vtherm-plugin-status-page>`;
  }
}

/** The page "Development" of the configuration: the plugins in development of this browser. */
export class CoreDevPluginsPage extends LitElement {
  static override properties = { language: { type: String } };
  declare language: string;
  constructor() {
    super();
    this.language = "";
  }
  protected override render(): TemplateResult {
    return html`<vtherm-dev-plugins-page .language=${this.language}></vtherm-dev-plugins-page>`;
  }
}
/** The section of the general configuration shown while there is no central configuration: it offers to start creating it. */
export class CoreCreateCentralPage extends LitElement {
  static override properties = { language: { type: String } };
  static override styles = css`
    :host {
      display: block;
      padding: 16px;
    }
    p {
      color: var(--secondary-text-color);
    }
    button {
      padding: 8px 16px;
      font: inherit;
      color: var(--text-primary-color);
      background-color: var(--primary-color);
      border: 0;
      border-radius: 4px;
      cursor: pointer;
    }
  `;
  declare language: string;
  constructor() {
    super();
    this.language = "";
  }
  protected override render(): TemplateResult {
    const create = () => requestCentralCreation(this);
    if (isDefined("ha-button")) {
      return html`<p>${t("config.create_central")}</p>
        <ha-button @click=${create}>${t("creation.create_central")}</ha-button>`;
    }
    // fallback: ha-button is not defined.
    return html`<p>${t("config.create_central")}</p>
      <button @click=${create}>${t("creation.create_central")}</button>`;
  }
}

/**
 * The page "Appearance" of the configuration: the choice between the VTherm palette and the theme of Home Assistant.
 *
 * The appearance is a preference of the browser, not a value of the central configuration: the page works whether or not a central
 * configuration exists, writes nothing to Home Assistant and draws no save action. It sends the choice to the panel, which keeps it
 * and repaints the dashboard.
 */
export class CoreAppearancePage extends LitElement {
  static override properties = { hass: { attribute: false }, appearance: { type: String }, hvacAnimations: { type: Boolean }, language: { type: String } };
  static override styles = [
    narrowStyles,
    css`
      :host {
        display: block;
        padding: 16px;
      }
      .help,
      .active {
        color: var(--secondary-text-color);
      }
      .active {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      fieldset {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 0;
        padding: 0;
        border: 0;
      }
      legend {
        padding: 0;
        margin-bottom: 8px;
        font-weight: 500;
      }
      label {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      .palette {
        display: inline-flex;
        gap: 2px;
      }
      /* The three accents of an appearance: the choice shows what it changes. */
      .palette span {
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      .animations {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-top: 16px;
      }
      .animations label {
        min-width: 0;
      }
    `,
  ];
  declare hass: Hass | undefined;
  /** The appearance of the dashboard, which the panel gives. */
  declare appearance: Appearance;
  /** Whether animated backgrounds are enabled on thermostat tiles. */
  declare hvacAnimations: boolean;
  declare language: string;
  constructor() {
    super();
    this.appearance = DEFAULT_APPEARANCE;
    this.hvacAnimations = DEFAULT_HVAC_ANIMATIONS;
    this.language = "";
  }

  private select(chosen: unknown): void {
    if (typeof chosen !== "string" || chosen === this.appearance) {
      return;
    }
    this.dispatchEvent(new CustomEvent<string>(APPEARANCE_SELECT_EVENT, { detail: chosen, bubbles: true, composed: true }));
  }

  private selectHvacAnimations(enabled: unknown): void {
    if (typeof enabled !== "boolean" || enabled === this.hvacAnimations) {
      return;
    }
    this.dispatchEvent(new CustomEvent<boolean>(HVAC_ANIMATIONS_SELECT_EVENT, { detail: enabled, bubbles: true, composed: true }));
  }

  private renderChoice(label: string): TemplateResult {
    if (isDefined("ha-selector")) {
      const selector = { select: { mode: "box", options: APPEARANCES.map((value) => ({ value, label: t(appearanceKey(value)) })) } };
      return html`<div role="radiogroup" aria-label=${label}>
        <ha-selector
          .hass=${this.hass}
          .selector=${selector}
          .value=${this.appearance}
          .label=${label}
          .required=${true}
          @value-changed=${(event: CustomEvent<{ value: unknown }>) => {
            event.stopPropagation();
            this.select(event.detail.value);
          }}
        ></ha-selector>
      </div>`;
    }
    // fallback: radio buttons in a group, when ha-selector is not defined.
    return html`<fieldset role="radiogroup">
      <legend>${label}</legend>
      ${APPEARANCES.map(
        (value) =>
          html`<label class="touch-target"
            ><input type="radio" name="appearance" value=${value} .checked=${value === this.appearance} @change=${() => this.select(value)} />
            ${t(appearanceKey(value))}</label
          >`,
      )}
    </fieldset>`;
  }

  protected override render(): TemplateResult {
    const label = t(APPEARANCE_CONTROL_LABEL);
    const animationLabel = t("shell.appearance.animations");
    const toggle = (event: Event) => this.selectHvacAnimations((event.target as HTMLInputElement).checked);
    return html`<p class="help">${t("shell.appearance.help")}</p>
      ${this.renderChoice(label)}
      <div class="animations">
        <label for="hvac-animations">${animationLabel}</label>
        ${isDefined("ha-switch")
          ? html`<ha-switch id="hvac-animations" .checked=${this.hvacAnimations} aria-label=${animationLabel} @change=${toggle}></ha-switch>`
          : html`<input id="hvac-animations" type="checkbox" .checked=${this.hvacAnimations} @change=${toggle} />`}
      </div>
      <p class="help">${t("shell.appearance.animations_help")}</p>
      <p class="active" role="status">
        <span class="palette" aria-hidden="true">
          <span style="background-color: var(--vtherm-accent)"></span>
          <span style="background-color: var(--vtherm-accent-secondary)"></span>
          <span style="background-color: var(--vtherm-accent-warm)"></span>
        </span>
        ${t("shell.appearance.active", { name: t(appearanceKey(this.appearance)) })}
      </p>`;
  }
}

/** Define the elements of the pages of the core plugin, once. */
export function defineCorePages(): void {
  const pages: [string, CustomElementConstructor][] = [
    ["core-overview-page", CoreOverviewPage],
    ["core-thermostat-overview-page", CoreThermostatOverviewPage],
    ["core-plugins-page", CorePluginsPage],
    ["core-dev-plugins-page", CoreDevPluginsPage],
    ["core-create-central-page", CoreCreateCentralPage],
    ["core-appearance-page", CoreAppearancePage],
  ];
  for (const [tag, element] of pages) {
    if (customElements.get(tag) === undefined) {
      customElements.define(tag, element);
    }
  }
}
