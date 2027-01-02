import { HassEntity } from "home-assistant-js-websocket";

export type WeatherWarning = {
  name: string;
  text?: string;
  threat_period?: string;
};

export type WarningSeverity = "watch" | "warning" | "severe";

/**
 * Reads the warnings from an entity's `active_warnings` attribute, which is a
 * list of `{ name, text?, threat_period? }`. Entries without a name are dropped.
 */
export const getActiveWarnings = (
  stateObj: HassEntity | undefined
): WeatherWarning[] => {
  const warnings: unknown = stateObj?.attributes.active_warnings;

  if (!Array.isArray(warnings)) {
    return [];
  }

  return warnings.filter(
    (warning): warning is WeatherWarning =>
      typeof warning?.name === "string" && warning.name !== ""
  );
};

/** MetService puts the severity in the name, e.g. "Heavy Rain Warning - Orange". */
export const getWarningSeverity = ({
  name,
}: WeatherWarning): WarningSeverity => {
  if (/\bred\b/i.test(name)) {
    return "severe";
  }

  return /\bwatch\b/i.test(name) ? "watch" : "warning";
};
