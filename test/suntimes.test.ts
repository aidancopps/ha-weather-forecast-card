import { describe, expect, it } from "vitest";
import { HomeAssistant } from "custom-card-helpers";
import { getSuntimesInfo } from "../src/helpers";

const hassAt = (latitude: number, longitude: number) =>
  ({ config: { latitude, longitude } }) as HomeAssistant;

const wellington = hassAt(-41.29, 174.78);
const longyearbyen = hassAt(78.22, 15.65);

describe("getSuntimesInfo", () => {
  it("should tell day from night where the sun rises and sets", () => {
    const noon = getSuntimesInfo(wellington, "2027-01-02T00:30:00Z");
    expect(noon?.sunrise).toBeInstanceOf(Date);
    expect(noon?.sunset).toBeInstanceOf(Date);
    expect(noon?.isNightTime).toBe(false);

    const midnight = getSuntimesInfo(wellington, "2027-01-02T12:30:00Z");
    expect(midnight?.isNightTime).toBe(true);
  });

  it.each(["2027-06-21T00:00:00Z", "2027-06-21T12:00:00Z"])(
    "should be day during midnight sun at %s",
    (datetime) => {
      expect(getSuntimesInfo(longyearbyen, datetime)).toEqual({
        sunrise: null,
        sunset: null,
        isNightTime: false,
      });
    }
  );

  it.each(["2027-12-21T00:00:00Z", "2027-12-21T12:00:00Z"])(
    "should be night during polar night at %s",
    (datetime) => {
      expect(getSuntimesInfo(longyearbyen, datetime)).toEqual({
        sunrise: null,
        sunset: null,
        isNightTime: true,
      });
    }
  );
});
