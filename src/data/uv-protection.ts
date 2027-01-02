import { HassEntity } from "home-assistant-js-websocket";
import { formatTimeParts, normalizeDate } from "../helpers";
import { ExtendedHomeAssistant } from "../types";

const formatTime = (hass: ExtendedHomeAssistant, datetime: string): string => {
  const { time, suffix } = formatTimeParts(hass, datetime);
  return suffix ? `${time} ${suffix}` : time;
};

/**
 * Reads today's sun protection times from an entity's `protection_window_start`
 * and `protection_window_end` attributes. Each is a timestamp, or text that is
 * shown as it is (e.g. "9:55am"). Timestamps for another day are ignored.
 */
export const getUvProtectionWindow = (
  hass: ExtendedHomeAssistant,
  stateObj: HassEntity | undefined,
  now = new Date()
): string | undefined => {
  const { protection_window_start, protection_window_end } =
    stateObj?.attributes ?? {};

  const times = [protection_window_start, protection_window_end].map(
    (value: unknown) => {
      if (typeof value !== "string" || value === "") {
        return undefined;
      }
      if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) {
        return value;
      }
      return normalizeDate(value) === normalizeDate(now.toISOString())
        ? formatTime(hass, value)
        : undefined;
    }
  );

  return times.every(Boolean) ? times.join(" – ") : undefined;
};
