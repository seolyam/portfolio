import { describe, expect, it } from "vitest";
import { isBelowFold } from "./reveal";

describe("reveal helpers", () => {
  it("marks only elements strictly below the initial viewport fold", () => {
    expect(isBelowFold(0, 900)).toBe(false);
    expect(isBelowFold(899, 900)).toBe(false);
    expect(isBelowFold(900, 900)).toBe(true);
    expect(isBelowFold(1200, 900)).toBe(true);
    expect(isBelowFold(-100, 900)).toBe(false);
  });
});
