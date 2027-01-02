import { afterAll, describe, expect, it } from "vitest";
import { fixture, waitUntil } from "@open-wc/testing";
import { html } from "lit";
import { MockHass } from "./mocks/hass";
import { ExtendedHomeAssistant, WeatherForecastCardConfig } from "../src/types";
import { WeatherForecastCard } from "../src/weather-forecast-card";
import { getActiveWarnings } from "../src/data/warnings";

import "../src/index";

// MockHass delivers forecasts after 100 ms. Let the last ones arrive before the
// DOM is torn down, otherwise the card renders without a document.
afterAll(() => new Promise((resolve) => setTimeout(resolve, 150)));

const createCard = async (config: Partial<WeatherForecastCardConfig>) => {
  const hass = new MockHass().getHass() as ExtendedHomeAssistant;
  hass.states["sensor.feels"] = {
    ...hass.states["sensor.temperature_outdoor"]!,
    entity_id: "sensor.feels",
    state: "12.0",
  };
  hass.states["sensor.high"] = {
    ...hass.states["sensor.feels"]!,
    entity_id: "sensor.high",
    state: "20.0",
  };
  hass.states["weather.demo"] = {
    ...hass.states["weather.demo"]!,
    attributes: {
      ...hass.states["weather.demo"]!.attributes,
      temperature: 13,
      apparent_temperature: 9,
    },
  };
  const full = {
    type: "custom:weather-forecast-card",
    entity: "weather.demo",
    ...config,
  } as WeatherForecastCardConfig;
  const card = await fixture<WeatherForecastCard>(
    html`<weather-forecast-card .hass=${hass} .config=${full}>
    </weather-forecast-card>`
  );
  card.setConfig(full);
  await card.updateComplete;
  await card.shadowRoot!.querySelector("wfc-current-weather")?.updateComplete;
  return card;
};

const text = (card: WeatherForecastCard, selector: string) =>
  card.shadowRoot!.querySelector(selector)?.textContent?.replace(/\s+/g, "");

describe("large layout", () => {
  it("shows the unit apart from the temperature, and the feels like entity", async () => {
    const card = await createCard({
      current: { layout: "large", feels_like_entity: "sensor.feels" },
    });

    expect(text(card, ".wfc-large .wfc-current-temperature")).toBe("13°C");
    expect(text(card, ".wfc-large .wfc-current-temperature sup")).toBe("°C");
    expect(text(card, ".wfc-current-feels-like")).toBe("Feelslike12°C");
  });

  it("falls back to the weather entity's apparent temperature", async () => {
    const card = await createCard({ current: { layout: "large" } });
    expect(text(card, ".wfc-current-feels-like")).toBe("Feelslike9°C");
  });

  it("hides feels like when its entity has no value", async () => {
    const card = await createCard({
      current: { layout: "large", feels_like_entity: "sensor.missing" },
    });
    expect(text(card, ".wfc-current-feels-like")).toBeUndefined();
  });

  it("is not used by default", async () => {
    const card = await createCard({});
    expect(card.shadowRoot!.querySelector(".wfc-large")).toBeNull();
    expect(text(card, ".wfc-current-temperature")).toBe("13°C");
    expect(text(card, ".wfc-current-feels-like")).toBeUndefined();
  });
});

describe("high and low entities", () => {
  const secondary = async (low: string) =>
    text(
      await createCard({
        show_forecast: false,
        current: {
          temperature_precision: 0,
          high_temperature_entity: "sensor.high",
          low_temperature_entity: low,
        },
      }),
      ".wfc-current-secondary-value"
    );

  it("are shown when the forecast is hidden", async () => {
    expect(await secondary("sensor.feels")).toBe("20°C/12°C");
  });

  it("are ignored unless both have a value", async () => {
    expect(await secondary("sensor.missing")).not.toContain("20°C");
  });
});

describe("forecast tabs", () => {
  const tabsOf = (card: WeatherForecastCard) =>
    Array.from(
      card.shadowRoot!.querySelectorAll<HTMLElement>(".wfc-forecast-tab")
    );
  const selected = (card: WeatherForecastCard) =>
    tabsOf(card).map((tab) => tab.getAttribute("aria-selected"));

  it("switches between daily and hourly", async () => {
    const card = await createCard({ forecast: { show_type_tabs: true } });
    await waitUntil(() => tabsOf(card).length === 2);
    expect(selected(card)).toEqual(["true", "false"]);

    tabsOf(card)[1]!.click();
    await card.updateComplete;
    expect(selected(card)).toEqual(["false", "true"]);

    // The selected tab does nothing.
    tabsOf(card)[1]!.click();
    await card.updateComplete;
    expect(selected(card)).toEqual(["false", "true"]);
  });

  it("is hidden when only one forecast is loaded", async () => {
    const card = await createCard({
      forecast_types: "daily",
      forecast: { show_type_tabs: true },
    });
    await waitUntil(
      () => card.shadowRoot!.querySelector(".wfc-forecast-slot") !== null
    );
    expect(tabsOf(card)).toHaveLength(0);
  });
});

describe("warnings from a headline", () => {
  const entity = (state: string) => ({
    entity_id: "sensor.warnings",
    state,
    attributes: { headline: "Heavy Rain Warning - Orange" },
    last_changed: "",
    last_updated: "",
    context: { id: "", user_id: null, parent_id: null },
  });

  it("is used only while a warning is active", () => {
    expect(getActiveWarnings(entity("orange"))).toEqual([
      { name: "Heavy Rain Warning - Orange" },
    ]);
    expect(getActiveWarnings(entity("none"))).toEqual([]);
    expect(getActiveWarnings(entity("unavailable"))).toEqual([]);
  });
});
