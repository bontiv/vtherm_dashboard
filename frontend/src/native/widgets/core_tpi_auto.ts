/**
 * The widget of the learning of Auto TPI, of the plugin `core_tpi`: its state, the cycles learned, the coefficients computed, the
 * confidence of the model, the thermal time constant, the heating capacity, the status of the last learning and its start. It reads the
 * sensor `auto_tpi_learning` of Versatile Thermostat (`sensor.py`).
 *
 * It is the only native widget that commands: a button starts and stops the learning with the service `set_auto_tpi_mode`, and a switch
 * asks to erase the learned data at the start. It does not keep a state of its own: the button follows the sensor.
 */

import type { HassState } from "@vtherm/dashboard-sdk";
import { css, html } from "lit";
import type { TemplateResult } from "lit";

import { renderAlert, renderButton, renderDialog, isDefined } from "../../components/ha.ts";
import { formatNumber } from "../../components/overview/format.ts";
import { NativeWidget, widgetStyles } from "./native-widget.ts";
import { isUnavailable, numberOf } from "./runtime.ts";

/** The key of the sensor of the learning. */
export const AUTO_TPI_SENSOR = "auto_tpi_learning";

/** The service of Versatile Thermostat that starts and stops the learning. */
const SERVICE_DOMAIN = "versatile_thermostat";
const SERVICE_SET_AUTO_TPI_MODE = "set_auto_tpi_mode";
/** The states in which the learning runs. */
const RUNNING_STATES: readonly string[] = ["active", "bootstrap"];
/** The icon of each state of the learning. */
const STATE_ICONS: Readonly<Record<string, string>> = {
  active: "mdi:school",
  bootstrap: "mdi:rocket-launch-outline",
  off: "mdi:stop-circle-outline",
  disabled: "mdi:cancel",
};

/** The message of a failed call: Home Assistant rejects with an object that has a `message`, not always an `Error`. */
function messageOf(failure: unknown): string {
  if (typeof failure === "object" && failure !== null && "message" in failure && typeof failure.message === "string") {
    return failure.message;
  }
  return String(failure);
}
/** The learning of Auto TPI. */
export class AutoTpiWidget extends NativeWidget {
  static override properties = {
    ...NativeWidget.properties,
    resetData: { state: true },
    confirming: { state: true },
    busy: { state: true },
    error: { state: true },
  };
  /** Whether the next start erases the data learned: the switch, off by default so that a start resumes the learning. */
  declare resetData: boolean;
  /** Whether the dialog that confirms the erasure is open. */
  declare confirming: boolean;
  /** Whether a call of the service is running. */
  declare busy: boolean;
  /** The message of the last call that failed. */
  declare error: string | undefined;
  static override styles = [
    widgetStyles,
    css`
      .commands {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
      }
      .reset {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      /* fallback: the dialog of the widget when ha-dialog is not defined. */
      .overlay {
        position: fixed;
        inset: 0;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--divider-color);
      }
      .dialog {
        max-width: 480px;
        padding: 16px 24px;
        background-color: var(--card-background-color);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 8px;
        min-width: 0;
      }
    `,
  ];

  /** Clock of the age of the start, replaced in the tests. */
  now: () => number = Date.now;
  constructor() {
    super();
    this.resetData = false;
    this.confirming = false;
    this.busy = false;
    this.error = undefined;
  }

  private get sensor(): HassState | undefined {
    const entityId = this.runtime.entities.byKey[AUTO_TPI_SENSOR];
    return entityId === undefined ? undefined : this.hass?.states[entityId];
  }

  protected override readEntities(): readonly string[] {
    const entityId = this.runtime.entities.byKey[AUTO_TPI_SENSOR];
    return entityId === undefined ? [] : [entityId];
  }

  /**
   * Start or stop the learning. `reinitialise` is always sent, as Versatile Thermostat erases the data when it is missing; a stop never
   * erases. The switch goes back off whatever the result, so that an erasure is always asked again.
   */
  private async setMode(start: boolean, reinitialise: boolean): Promise<void> {
    const climateId = this.runtime.climateId;
    if (this.hass === undefined || climateId === undefined || this.busy) {
      return;
    }
    this.busy = true;
    this.error = undefined;
    try {
      await this.hass.callService(SERVICE_DOMAIN, SERVICE_SET_AUTO_TPI_MODE, { entity_id: climateId, auto_tpi_mode: start, reinitialise });
    } catch (failure) {
      this.error = this.text("widget.auto_tpi.error", { message: messageOf(failure) });
    } finally {
      this.busy = false;
      this.resetData = false;
    }
  }
  /** The click on the button: a stop, a resume, or the start of an erasure that the user still has to confirm. */
  private toggle(running: boolean): void {
    this.error = undefined;
    if (running) {
      void this.setMode(false, false);
    } else if (this.resetData) {
      this.confirming = true;
    } else {
      void this.setMode(true, false);
    }
  }
  private renderCommands(state: string): TemplateResult | undefined {
    const running = RUNNING_STATES.includes(state);
    if (this.runtime.climateId === undefined || (!running && state !== "off")) {
      return undefined;
    }
    const label = this.text("widget.auto_tpi.reset_data");
    const change = (event: Event) => {
      this.resetData = (event.target as HTMLInputElement).checked;
    };
    return html`<div class="commands">
        ${renderButton(this.text(running ? "widget.auto_tpi.stop_button" : "widget.auto_tpi.start_button"), () => this.toggle(running), {
          className: running ? "stop" : "start",
          disabled: this.busy,
        })}
        ${running
          ? undefined
          : html`<label class="reset"
              ><span>${label}</span>${isDefined("ha-switch")
                ? html`<ha-switch .checked=${this.resetData} .disabled=${this.busy} aria-label=${label} @change=${change}></ha-switch>`
                : // fallback: a checkbox, when ha-switch is not defined.
                  html`<input type="checkbox" .checked=${this.resetData} ?disabled=${this.busy} @change=${change} />`}</label
            >`}
      </div>
      ${this.error === undefined ? undefined : renderAlert("error", this.error, "failure")}
      ${this.confirming ? this.renderConfirmation() : undefined}`;
  }
  private renderConfirmation(): TemplateResult {
    const close = () => {
      this.confirming = false;
    };
    return renderDialog({
      title: this.text("widget.auto_tpi.reset_title"),
      body: html`<p>${this.text("widget.auto_tpi.reset_body")}</p>`,
      confirm: {
        label: this.text("widget.auto_tpi.reset_confirm"),
        className: "confirm-reset",
        onClick: () => {
          close();
          void this.setMode(true, true);
        },
      },
      cancel: { label: this.text("widget.auto_tpi.cancel"), className: "cancel-reset", onClick: close },
    });
  }
  /** A line of a label and a value; a value that the sensor does not give is "—". */
  private row(kind: string, value: string | undefined): TemplateResult {
    return html`<div class="row ${kind}"><span class="note">${this.text(`widget.auto_tpi.${kind}`)}</span><span>${value ?? "—"}</span></div>`;
  }

  protected override render(): TemplateResult {
    const sensor = this.sensor;
    if (sensor === undefined || isUnavailable(sensor)) {
      return html`<vtherm-widget-card .heading=${this.text("widget.auto_tpi.title")} .status=${"unavailable"} .text=${this.text}></vtherm-widget-card>`;
    }
    const attributes = sensor.attributes;
    const number = (key: string, digits = 3) => {
      const value = numberOf(attributes[key]);
      return value === undefined ? undefined : formatNumber(this.hass, value, digits);
    };
    const state = sensor.state;
    const stateKey = `widget.auto_tpi.state.${state}`;
    const cycles = numberOf(attributes["heating_cycles_count"]);
    const confidence = numberOf(attributes["model_confidence"]);
    const capacity = attributes["capacity_heat_status"];
    const status = attributes["last_learning_status"];
    const start = attributes["learning_start_dt"];
    return html`<vtherm-widget-card .heading=${this.text("widget.auto_tpi.title")} .text=${this.text}>
      <div class="lines">
        <vtherm-state-icon
          class="state ${state}"
          .icon=${STATE_ICONS[state] ?? "mdi:help-circle-outline"}
          .label=${this.knows(stateKey) ? this.text(stateKey) : state}
          tone=${state === "active" || state === "bootstrap" ? "active" : "normal"}
        ></vtherm-state-icon>
        ${this.row("cycles", cycles === undefined ? undefined : this.text("widget.auto_tpi.cycles_count", { count: formatNumber(this.hass, cycles, 0) }))}
        ${this.row("cycles_by_coef", this.text("widget.auto_tpi.cycles_value", { int: number("coeff_int_cycles", 0) ?? "—", ext: number("coeff_ext_cycles", 0) ?? "—" }))}
        ${this.row("coefficients", this.text("widget.auto_tpi.coefficients_value", { int: number("calculated_coef_int") ?? "—", ext: number("calculated_coef_ext") ?? "—" }))}
        <vtherm-bar
          class="confidence"
          .hass=${this.hass}
          .label=${this.text("widget.auto_tpi.confidence")}
          .value=${confidence === undefined ? undefined : Math.round(confidence * 100)}
          .max=${100}
          .unit=${"%"}
          .text=${this.text}
        ></vtherm-bar>
        ${this.row("time_constant", number("thermal_time_constant_hours", 1) === undefined ? undefined : `${number("thermal_time_constant_hours", 1)} h`)}
        ${capacity === undefined
          ? undefined
          : html`<vtherm-state-icon
              class="capacity ${String(capacity)}"
              .icon=${capacity === "learned" ? "mdi:check-circle-outline" : "mdi:progress-clock"}
              .label=${this.text(capacity === "learned" ? "widget.auto_tpi.capacity_learned" : "widget.auto_tpi.capacity_learning", {
                value: number("max_capacity_heat", 2) ?? "—",
                count: number("capacity_heat_count", 0) ?? "—",
              })}
            ></vtherm-state-icon>`}
        ${typeof status === "string" && status !== "" ? this.row("last_status", status) : undefined}
        ${typeof start === "string" && start !== ""
          ? html`<div class="row start"><span class="note">${this.text("widget.auto_tpi.start")}</span><vtherm-age .hass=${this.hass} .date=${start} .now=${this.now}></vtherm-age></div>`
          : undefined}
        ${this.renderCommands(state)}
      </div>
    </vtherm-widget-card>`;
  }
}
