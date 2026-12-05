import { describe, expect, it } from "vitest";
import { checker, formatFigure, parseFigure } from "./motion";

describe("checker", () => {
  it("lays out cols × rows tiles in reading order", () => {
    const tiles = checker(8, 8);
    expect(tiles).toHaveLength(64);
    expect(tiles[0]).toMatchObject({ row: 0, col: 0 });
    expect(tiles[9]).toMatchObject({ row: 1, col: 1 });
    expect(checker(5, 2).at(-1)).toMatchObject({ row: 1, col: 4 });
  });

  it("colours squares like a board seen from white: a8 light, b8 and a1 dark, e4 light", () => {
    const board = checker(8, 8);
    const at = (file: number, rank: number) => board[(8 - rank) * 8 + file];
    expect(at(0, 8).dark).toBe(false);
    expect(at(1, 8).dark).toBe(true);
    expect(at(0, 1).dark).toBe(true);
    expect(at(4, 4).dark).toBe(false);
  });

  it("measures each tile's distance in moves from an origin square, king-walk style", () => {
    const board = checker(8, 8);
    const e4 = { row: 4, col: 4 };
    expect(checker(8, 8, e4)[4 * 8 + 4].distance).toBe(0);
    expect(checker(8, 8, e4)[0].distance).toBe(4);
    expect(checker(8, 8, e4)[63].distance).toBe(3);
    expect(board[63].distance).toBe(7);
  });
});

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
