import { describe, expect, it } from "vitest";

import { computePrizePool, computeWinnerSplits } from "../prize";

describe("prize distribution", () => {
  it("splits pools by 40/35/25 and rolls over 5-match when no winner", () => {
    const pool = computePrizePool(1000, 0);
    const payouts = computeWinnerSplits(pool, { five: [], four: ["u1"], three: ["u2", "u3"] });

    expect(pool.fiveMatchPool).toBe(400);
    expect(pool.fourMatchPool).toBe(350);
    expect(pool.threeMatchPool).toBe(250);
    expect(pool.rolloverOut).toBe(400);
    expect(payouts.u1).toBe(350);
    expect(payouts.u2).toBe(125);
    expect(payouts.u3).toBe(125);
  });
});
