import { describe, expect, it } from "vitest";
import { BLINK_MAX_MS, BLINK_MIN_MS, nextBlinkDelay } from "./blink";

describe("blink timing", () => {
  it("always returns a delay within 9-14 s", () => {
    expect(BLINK_MIN_MS).toBe(9000);
    expect(BLINK_MAX_MS).toBe(14000);

    expect(nextBlinkDelay(() => 0)).toBe(9000);
    expect(nextBlinkDelay(() => 0.5)).toBe(11500);
    expect(nextBlinkDelay(() => 1)).toBe(14000);
  });

  it("clamps out-of-range random inputs into [9000, 14000]", () => {
    expect(nextBlinkDelay(() => -0.25)).toBe(9000);
    expect(nextBlinkDelay(() => 1.5)).toBe(14000);
  });

  it("samples within bounds using default Math.random", () => {
    for (let i = 0; i < 50; i++) {
      const delay = nextBlinkDelay();
      expect(delay).toBeGreaterThanOrEqual(BLINK_MIN_MS);
      expect(delay).toBeLessThanOrEqual(BLINK_MAX_MS);
    }
  });
});
