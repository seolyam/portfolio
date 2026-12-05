import { describe, expect, it } from "vitest";
import {
  clamp,
  easeInOutCubic,
  heroRectAtScroll,
  interpolateRect,
  lerp,
  perchProgress,
  pupilOffset,
} from "./perch";

describe("perch math", () => {
  it("clamps values into [min, max]", () => {
    expect(clamp(-0.5)).toBe(0);
    expect(clamp(0.4)).toBe(0.4);
    expect(clamp(2.5)).toBe(1);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-5, 2, 10)).toBe(2);
  });

  it("linearly interpolates between a and b", () => {
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 0.5)).toBe(15);
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it("applies symmetric cubic in-out easing clamped to [0, 1]", () => {
    expect(easeInOutCubic(-1)).toBe(0);
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(2)).toBe(1);

    const early = easeInOutCubic(0.25);
    const late = easeInOutCubic(0.75);
    expect(early).toBeLessThan(0.25);
    expect(late).toBeGreaterThan(0.75);
    expect(early + late).toBeCloseTo(1, 10);
  });

  it("computes perch progress over the first half viewport", () => {
    expect(perchProgress(0, 1000)).toBe(0);
    expect(perchProgress(250, 1000)).toBe(0.5);
    expect(perchProgress(500, 1000)).toBe(1);
    expect(perchProgress(1200, 1000)).toBe(1);
    expect(perchProgress(-20, 1000)).toBe(0);
    expect(perchProgress(100, 0)).toBe(0);
  });

  it("shifts cached document-space hero rect by current scroll position", () => {
    const docHero = { left: 800, top: 420, width: 320 };
    expect(heroRectAtScroll(docHero, 0, 0)).toEqual({ left: 800, top: 420, width: 320 });
    expect(heroRectAtScroll(docHero, 200, 0)).toEqual({ left: 800, top: 220, width: 320 });
  });

  it("interpolates hero -> header x, y, and width using cubic in-out easing", () => {
    const hero = { left: 800, top: 300, width: 320 };
    const header = { left: 32, top: 18, width: 44 };

    expect(interpolateRect(hero, header, 0)).toEqual({ x: 800, y: 300, width: 320 });
    expect(interpolateRect(hero, header, 1)).toEqual({ x: 32, y: 18, width: 44 });

    const mid = interpolateRect(hero, header, 0.5);
    expect(mid.x).toBeCloseTo(416, 6);
    expect(mid.y).toBeCloseTo(159, 6);
    expect(mid.width).toBeCloseTo(182, 6);
  });

  it("supports snapped interpolation when reduced motion is enabled", () => {
    const hero = { left: 800, top: 300, width: 320 };
    const header = { left: 32, top: 18, width: 44 };

    expect(interpolateRect(hero, header, 0.4, true)).toEqual({ x: 800, y: 300, width: 320 });
    expect(interpolateRect(hero, header, 1, true)).toEqual({ x: 32, y: 18, width: 44 });
  });

  it("computes bounded pupil tracking offsets up to maxOffset", () => {
    const right = pupilOffset(500, 100, 100, 100, 1.5);
    expect(right.x).toBeCloseTo(1.5, 6);
    expect(right.y).toBeCloseTo(0, 6);

    const diag = pupilOffset(200, 200, 100, 100, 1.5);
    expect(Math.hypot(diag.x, diag.y)).toBeCloseTo(1.5, 6);
    expect(diag.x).toBeGreaterThan(0);
    expect(diag.y).toBeGreaterThan(0);

    const center = pupilOffset(100, 100, 100, 100, 1.5);
    expect(center).toEqual({ x: 0, y: 0 });
  });
});
