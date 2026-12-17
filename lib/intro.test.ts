import { describe, expect, it } from "vitest";
import { FULL_INTRO_TIMING, selectIntroTiming, SHORT_INTRO_TIMING } from "./intro";

describe("intro timing selection", () => {
  it("uses the 2.0 s full intro on desktop viewports with > 4 cores or unknown concurrency", () => {
    expect(selectIntroTiming(1440, 8)).toEqual(FULL_INTRO_TIMING);
    expect(selectIntroTiming(640, 8)).toEqual(FULL_INTRO_TIMING);
    expect(selectIntroTiming(1440, undefined)).toEqual(FULL_INTRO_TIMING);
    expect(FULL_INTRO_TIMING.totalDuration).toBeCloseTo(2.0, 6);
    expect(FULL_INTRO_TIMING.flyAt + FULL_INTRO_TIMING.flyDuration).toBeCloseTo(2.0, 6);
  });

  it("uses the ~1.3 s short intro on viewports narrower than 640 px", () => {
    expect(selectIntroTiming(390, 8)).toEqual(SHORT_INTRO_TIMING);
    expect(selectIntroTiming(639, 16)).toEqual(SHORT_INTRO_TIMING);
    expect(selectIntroTiming(390)).toEqual(SHORT_INTRO_TIMING);
    expect(SHORT_INTRO_TIMING.lidsAt).toBe(0.1);
    expect(SHORT_INTRO_TIMING.lidsAt + SHORT_INTRO_TIMING.lidsDuration).toBeCloseTo(0.4, 6);
    expect(SHORT_INTRO_TIMING.vAt).toBe(0.45);
    expect(SHORT_INTRO_TIMING.beakAt).toBe(0.6);
    expect(SHORT_INTRO_TIMING.flyAt).toBe(0.8);
    expect(SHORT_INTRO_TIMING.flyDuration).toBe(0.5);
    expect(SHORT_INTRO_TIMING.totalDuration).toBeCloseTo(1.3, 6);
  });

  it("uses the short intro when hardwareConcurrency <= 4 even on wide viewports", () => {
    expect(selectIntroTiming(1440, 4)).toEqual(SHORT_INTRO_TIMING);
    expect(selectIntroTiming(1440, 2)).toEqual(SHORT_INTRO_TIMING);
    expect(selectIntroTiming(1440, 1)).toEqual(SHORT_INTRO_TIMING);
  });

  it("ignores non-positive or non-finite hardwareConcurrency values", () => {
    expect(selectIntroTiming(1440, 0)).toEqual(FULL_INTRO_TIMING);
    expect(selectIntroTiming(1440, Number.NaN)).toEqual(FULL_INTRO_TIMING);
  });
});
