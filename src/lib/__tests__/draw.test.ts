import { describe, expect, it } from "vitest";

import { countMatches, generateDrawNumbers } from "../draw";

describe("draw utilities", () => {
  it("returns 5 draw numbers within range", () => {
    const nums = generateDrawNumbers("random", []);
    expect(nums).toHaveLength(5);
    expect(nums.every((n) => n >= 1 && n <= 45)).toBe(true);
  });

  it("counts matches correctly", () => {
    const matches = countMatches([1, 2, 3, 4, 5], [3, 4, 6, 7, 8]);
    expect(matches).toBe(2);
  });
});
