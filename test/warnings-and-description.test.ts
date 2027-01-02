import { afterAll, describe, expect, it } from "vitest";
import { fixture } from "@open-wc/testing";
import { html } from "lit";
import { MockHass } from "./mocks/hass";
import { ExtendedHomeAssistant, WeatherForecastCardConfig } from "../src/types";
import { WeatherForecastCard } from "../src/weather-forecast-card";
import { getActiveWarnings, getWarningSeverity } from "../src/data/warnings";
import { getUvProtectionWindow } from "../src/data/uv-protection";
import { getReferencedCurrentEntities } from "../src/helpers";

import "../src/index";

// MockHass delivers forecasts after 100 ms. Let the last ones arrive before the
// DOM is torn down, otherwise the card renders without a document.
afterAll(() => new Promise((resolve) => setTimeout(resolve, 150)));

const WARNING = {
  name: "Heavy Rain Warning - Orange",
  text: "Heavy rain is easing.",
  threat_period: "5hrs from 8pm Sat",
};

const config: WeatherForecastCardConfig = {
  type: "custom:weather-forecast-card",
  entity: "weather.demo",
  warnings_entity: "sensor.warnings",
  current: {
    description_entity: "sensor.description",
    uv_protection_entity: "sensor.uv",
  },
};

const entity = (
  entity_id: string,
  state: string,
  attributes: Record<string, unknown> = {}
) => ({
  entity_id,
  state,
  attributes,
  last_changed: "",
  last_updated: "",
  context: { id: "", user_id: null, parent_id: null },
});

const createHass = (
  description: string,
  active_warnings?: unknown,
  uv: Record<string, unknown> = {}
) => {
  const hass = new MockHass().getHass() as ExtendedHomeAssistant;

  return {
    ...hass,
    states: {
      ...hass.states,
      "sensor.description": entity("sensor.description", description),
      "sensor.uv": entity("sensor.uv", "high", uv),
      "sensor.warnings": entity("sensor.warnings", "1", { active_warnings }),
    },
  } as ExtendedHomeAssistant;
};

const createCard = async (hass: ExtendedHomeAssistant) => {
  const card = await fixture<WeatherForecastCard>(
    html`<weather-forecast-card
      .hass=${hass}
      .config=${config}
    ></weather-forecast-card>`
  );
  card.setConfig(config);
  await card.updateComplete;
  await card.shadowRoot!.querySelector("wfc-current-weather")!.updateComplete;
  return card;
};

const descriptionOf = (card: WeatherForecastCard) =>
  card.shadowRoot!.querySelector(".wfc-current-description");
const warningsOf = (card: WeatherForecastCard) =>
  card.shadowRoot!.querySelector("wfc-weather-warnings");

describe("forecast description", () => {
  it("renders only the text", async () => {
    const el = descriptionOf(await createCard(createHass("Rain, then fine.")));

    expect(el?.textContent).toBe("Rain, then fine.");
    expect(el?.children).toHaveLength(0);
  });

  it.each(["unavailable", "unknown", ""])(
    "renders nothing when the state is '%s'",
    async (state) => {
      expect(descriptionOf(await createCard(createHass(state)))).toBeNull();
    }
  );
});

describe("UV protection times", () => {
  const uvOf = (card: WeatherForecastCard) =>
    card.shadowRoot!.querySelector(".wfc-current-uv-protection");
  const window = (start: unknown, end: unknown) => ({
    protection_window_start: start,
    protection_window_end: end,
  });

  it("renders the times, and nothing without them", async () => {
    const shown = uvOf(
      await createCard(createHass("", [], window("9:55am", "4:10pm")))
    );
    expect(shown?.textContent).toContain("Sun protection 9:55am – 4:10pm");

    expect(
      uvOf(await createCard(createHass("", [], window(null, null))))
    ).toBeNull();
  });

  it("formats timestamps, only when they are for today", () => {
    const hass = createHass("");
    const at = (hour: number, minute: number) =>
      new Date(2027, 0, 3, hour, minute).toISOString();
    const uv = entity("sensor.uv", "high", window(at(9, 55), at(16, 10)));

    expect(
      getUvProtectionWindow(hass, uv, new Date(2027, 0, 3, 20))
    ).toMatch(/^0?9:55.* – (16|0?4):10/);
    expect(
      getUvProtectionWindow(hass, uv, new Date(2027, 0, 2, 20))
    ).toBeUndefined();
  });

  it("needs both times", () => {
    const uv = entity("sensor.uv", "high", window("9:55am", null));
    expect(getUvProtectionWindow(createHass(""), uv)).toBeUndefined();
  });
});

describe("weather warnings", () => {
  it("renders a banner per warning and opens its details", async () => {
    const second = { name: "Strong Wind Watch" };
    const el = warningsOf(
      await createCard(createHass("Rain", [WARNING, second]))
    )!;
    await el.updateComplete;

    const banners = el.shadowRoot!.querySelectorAll<HTMLElement>(".banner");
    expect(banners).toHaveLength(2);
    expect(banners[0]!.textContent).toContain(WARNING.name);
    expect(banners[0]!.textContent).toContain(WARNING.threat_period);

    banners[0]!.click();
    await el.updateComplete;
    await Promise.resolve();

    const dialog = el.shadowRoot!.querySelector("dialog")!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain(WARNING.text);

    dialog.querySelector<HTMLElement>(".close")!.click();
    expect(dialog.open).toBe(false);
  });

  it("appears and disappears when the entity changes", async () => {
    const card = await createCard(createHass("Rain", []));
    expect(warningsOf(card)).toBeNull();

    card.hass = createHass("Rain", [WARNING]);
    await card.updateComplete;
    expect(warningsOf(card)).not.toBeNull();

    card.hass = createHass("Rain", undefined);
    await card.updateComplete;
    expect(warningsOf(card)).toBeNull();
  });

  it("ignores malformed warnings", () => {
    const stateObj = entity("sensor.warnings", "1", {
      active_warnings: [null, {}, "x", { name: "" }, WARNING],
    });

    expect(getActiveWarnings(stateObj)).toEqual([WARNING]);
    expect(getActiveWarnings(undefined)).toEqual([]);
  });

  it.each([
    ["Heavy Rain Warning - Orange", "warning"],
    ["Strong Wind Warning - Red", "severe"],
    ["Strong Wind Watch", "watch"],
    ["Reduced Visibility Warning", "warning"],
  ])("maps '%s' to %s", (name, severity) => {
    expect(getWarningSeverity({ name })).toBe(severity);
  });
});

it("tracks the entities, with or without a current section", () => {
  expect(getReferencedCurrentEntities(config)).toEqual([
    "sensor.warnings",
    "sensor.description",
    "sensor.uv",
  ]);
  expect(
    getReferencedCurrentEntities({ ...config, current: undefined })
  ).toEqual(["sensor.warnings"]);
});

it("reserves grid height for warnings and a description", () => {
  const card = document.createElement(
    "weather-forecast-card"
  ) as WeatherForecastCard;
  card.setConfig({ type: config.type, entity: config.entity });
  const base = card.getGridOptions().rows as number;
  card.setConfig(config);

  expect(card.getGridOptions().rows).toBe(base + 2);
});
