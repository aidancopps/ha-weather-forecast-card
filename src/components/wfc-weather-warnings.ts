import { css, html, LitElement, nothing, TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import {
  getActiveWarnings,
  getWarningSeverity,
  WeatherWarning,
} from "../data/warnings";
import { ExtendedHomeAssistant } from "../types";

@customElement("wfc-weather-warnings")
export class WfcWeatherWarnings extends LitElement {
  @property({ attribute: false }) hass!: ExtendedHomeAssistant;
  @property({ attribute: false }) entity!: string;

  @state() private _selected?: WeatherWarning;

  @query("dialog") private _dialog?: HTMLDialogElement;

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--ha-space-2, 8px);
    }
    :host([hidden]) {
      display: none;
    }
    .watch {
      --severity-color: var(--yellow-color, #ffeb3b);
    }
    .warning {
      --severity-color: var(--warning-color, #ffa600);
    }
    .severe {
      --severity-color: var(--error-color, #db4437);
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    .banner {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      gap: var(--ha-space-3, 12px);
      width: 100%;
      padding: var(--ha-space-2, 8px) var(--ha-space-3, 12px);
      border: 0;
      border-radius: var(--ha-border-radius-lg, 12px);
      background: none;
      text-align: start;
      font-size: var(--ha-font-size-m, 14px);
      line-height: var(--ha-line-height-condensed, 1.2);
      color: var(--primary-text-color, #212121);
    }
    .banner::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--severity-color);
      opacity: 0.2;
    }
    .banner:focus-visible {
      outline: 2px solid var(--severity-color);
      outline-offset: 2px;
    }
    .banner > * {
      position: relative;
    }
    ha-icon {
      flex: none;
      color: var(--severity-color);
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .name {
      font-weight: 500;
    }
    .period {
      color: var(--secondary-text-color, #727272);
    }
    dialog {
      box-sizing: border-box;
      width: min(480px, calc(100vw - 32px));
      max-height: 80vh;
      overflow-y: auto;
      padding: 24px;
      border: 0;
      border-top: 4px solid var(--severity-color);
      border-radius: var(--ha-border-radius-lg, 12px);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      line-height: 1.5;
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.6);
    }
    h2 {
      margin: 0 0 4px;
      font-size: var(--ha-font-size-xl, 20px);
      font-weight: 500;
    }
    p {
      margin: 16px 0;
      white-space: pre-line;
    }
    .close {
      display: block;
      margin-left: auto;
      padding: 8px 16px;
      border: 0;
      border-radius: var(--ha-border-radius-lg, 12px);
      background: var(--secondary-background-color, #e5e5e5);
    }
  `;

  protected render(): TemplateResult | typeof nothing {
    const warnings = getActiveWarnings(this.hass?.states[this.entity]);

    if (warnings.length === 0) {
      return nothing;
    }

    return html`
      ${warnings.map(
        (warning) => html`
          <button
            type="button"
            class="banner ${getWarningSeverity(warning)}"
            aria-haspopup="dialog"
            @click=${() => this.showDetails(warning)}
          >
            <ha-icon icon="mdi:alert"></ha-icon>
            <span class="text">
              <span class="name">${warning.name}</span>
              ${warning.threat_period
                ? html`<span class="period">${warning.threat_period}</span>`
                : nothing}
            </span>
          </button>
        `
      )}
      <dialog
        class=${this._selected ? getWarningSeverity(this._selected) : ""}
        aria-labelledby="title"
        @click=${this.onDialogClick}
      >
        <h2 id="title">${this._selected?.name}</h2>
        <div class="period">${this._selected?.threat_period}</div>
        ${this._selected?.text
          ? html`<p>${this._selected.text}</p>`
          : nothing}
        <button type="button" class="close" @click=${this.closeDetails}>
          ${this.hass.localize("ui.common.close") || "Close"}
        </button>
      </dialog>
    `;
  }

  private async showDetails(warning: WeatherWarning): Promise<void> {
    this._selected = warning;
    await this.updateComplete;
    this._dialog?.showModal?.();
  }

  private closeDetails = (): void => {
    this._dialog?.close();
  };

  // The content has its own padding, so only a click outside of the dialog's
  // box is a click on the backdrop.
  private onDialogClick = (event: MouseEvent): void => {
    const box = this._dialog?.getBoundingClientRect();

    if (
      event.target === this._dialog &&
      box &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom)
    ) {
      this.closeDetails();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "wfc-weather-warnings": WfcWeatherWarnings;
  }
}
