import { describe, expect, it } from "vitest";
import { OWL_EYES, OWL_LIDS, OWL_PATHS, OWL_VIEWBOX, type LidState } from "./owl";

const parsePolygonPoints = (points: string) =>
  points.split(" ").map((pair) => pair.split(",").map(Number) as [number, number]);

describe("owl geometry", () => {
  it("exposes valid viewBox and paths", () => {
    expect(OWL_VIEWBOX).toBe("8 38 184 124");
    expect(OWL_PATHS.arm.startsWith("M")).toBe(true);
    expect(OWL_PATHS.beak.startsWith("M")).toBe(true);
  });

  it("defines 4-point symmetric lid polygons for day, night, and closed states", () => {
    const states: LidState[] = ["day", "night", "closed"];
    for (const state of states) {
      const left = parsePolygonPoints(OWL_LIDS[state].left);
      const right = parsePolygonPoints(OWL_LIDS[state].right);

      expect(left, `${state} left vertex count`).toHaveLength(4);
      expect(right, `${state} right vertex count`).toHaveLength(4);

      for (const [x, y] of [...left, ...right]) {
        expect(Number.isFinite(x)).toBe(true);
        expect(Number.isFinite(y)).toBe(true);
      }

      // Mirror symmetry across x = 100
      const mirroredLeftX = left.map(([x]) => 200 - x).sort((a, b) => a - b);
      const rightX = right.map(([x]) => x).sort((a, b) => a - b);
      expect(rightX, `${state} x-axis symmetry`).toEqual(mirroredLeftX);

      const leftY = left.map(([, y]) => y).sort((a, b) => a - b);
      const rightY = right.map(([, y]) => y).sort((a, b) => a - b);
      expect(rightY, `${state} y-axis symmetry`).toEqual(leftY);
    }
  });

  it("sets night lids steeper (fiercer) than day lids and closed lids completely below the eyes", () => {
    const dayLeft = parsePolygonPoints(OWL_LIDS.day.left);
    const nightLeft = parsePolygonPoints(OWL_LIDS.night.left);
    const closedLeft = parsePolygonPoints(OWL_LIDS.closed.left);

    const daySlope = dayLeft[1][1] - dayLeft[0][1];
    const nightSlope = nightLeft[1][1] - nightLeft[0][1];
    expect(nightSlope).toBeGreaterThan(daySlope);

    const eyeBottom = OWL_EYES.left.cy + OWL_EYES.left.r;
    for (const [, y] of closedLeft) {
      expect(y).toBeGreaterThan(eyeBottom);
    }
  });
});
