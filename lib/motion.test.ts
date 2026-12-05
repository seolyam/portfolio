import { describe, expect, it } from "vitest";
import { formatFigure, parseFigure } from "./motion";

describe("parseFigure / formatFigure", () => {
  it("reads the number out of a metric and keeps its unit as a suffix", () => {
    expect(parseFigure("1,000+")).toEqual({ to: 1000, decimals: 0, grouped: true, prefix: "", suffix: "+" });
    expect(parseFigure("17.5M+")).toEqual({ to: 17.5, decimals: 1, grouped: false, prefix: "", suffix: "M+" });
    expect(parseFigure("100%")).toMatchObject({ to: 100, suffix: "%" });
    expect(parseFigure("0")).toMatchObject({ to: 0, suffix: "" });
  });

  it("returns null for a value with no number to count", () => {
    expect(parseFigure("Live")).toBeNull();
  });

  it("formats any frame of the count in the metric's own style", () => {
    const thousand = parseFigure("1,000+")!;
    expect(formatFigure(0, thousand)).toBe("0+");
    expect(formatFigure(512.4, thousand)).toBe("512+");
    expect(formatFigure(1000, thousand)).toBe("1,000+");
    const visits = parseFigure("17.5M+")!;
    expect(formatFigure(3.14, visits)).toBe("3.1M+");
    expect(formatFigure(17.5, visits)).toBe("17.5M+");
  });

  it("lands exactly on the original text", () => {
    for (const value of ["1,000+", "17.5M+", "3M+", "100%", "44", "550+", "160+"]) {
      const spec = parseFigure(value)!;
      expect(formatFigure(spec.to, spec)).toBe(value);
    }
  });
});
