import { describe, expect, it } from "vitest";
import {
  BLINK_MAX_MS,
  BLINK_MIN_MS,
  GLANCE_MAX_MS,
  GLANCE_MAX_OFFSET,
  GLANCE_MIN_MS,
  nextBlinkDelay,
  nextGlanceDelay,
  nextGlanceTarget,
} from "./blink";
import { OWL_EYES } from "./owl";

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

describe("idle glance helpers", () => {
  it("returns glance intervals bounded to 4-6 s", () => {
    expect(GLANCE_MIN_MS).toBe(4000);
    expect(GLANCE_MAX_MS).toBe(6000);

    expect(nextGlanceDelay(() => 0)).toBe(4000);
    expect(nextGlanceDelay(() => 0.5)).toBe(5000);
    expect(nextGlanceDelay(() => 1)).toBe(6000);
    expect(nextGlanceDelay(() => -1)).toBe(4000);
    expect(nextGlanceDelay(() => 2)).toBe(6000);
  });

  it("returns pupil targets strictly within maxOffset radius", () => {
    for (let i = 0; i < 100; i++) {
      const pt = nextGlanceTarget();
      const mag = Math.hypot(pt.x, pt.y);
      expect(mag).toBeGreaterThan(0);
      expect(mag).toBeLessThanOrEqual(GLANCE_MAX_OFFSET + 1e-9);
    }
  });

  it("maps deterministic angles and radii cleanly and handles zero maxOffset", () => {
    const seq = [0, 1];
    let idx = 0;
    const right = nextGlanceTarget(1.5, () => seq[idx++] ?? 0);
    expect(right.x).toBeCloseTo(1.5, 6);
    expect(right.y).toBeCloseTo(0, 6);

    expect(nextGlanceTarget(0)).toEqual({ x: 0, y: 0 });
    expect(nextGlanceTarget(-2)).toEqual({ x: 0, y: 0 });
  });
});

describe("glance reach", () => {
  it("moves the pupils far enough to read as a look at hero size", () => {
    expect(GLANCE_MAX_OFFSET).toBeGreaterThanOrEqual(3);
  });

  it("keeps each pupil inside its eye at the furthest glance", () => {
    for (const eye of [OWL_EYES.left, OWL_EYES.right]) {
      const rest = Math.hypot(eye.pupil.cx - eye.cx, eye.pupil.cy - eye.cy);
      expect(rest + GLANCE_MAX_OFFSET + eye.pupil.r).toBeLessThanOrEqual(eye.r);
    }
  });
});
