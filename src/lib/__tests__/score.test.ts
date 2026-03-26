import { describe, expect, it } from "vitest";

import { insertRollingScore } from "../score";

describe("insertRollingScore", () => {
  it("keeps only latest five scores and sorts desc by date", () => {
    const start = [
      { score: 10, playedAt: "2026-01-01" },
      { score: 20, playedAt: "2026-01-02" },
      { score: 30, playedAt: "2026-01-03" },
      { score: 40, playedAt: "2026-01-04" },
      { score: 15, playedAt: "2026-01-05" },
    ];

    const next = insertRollingScore(start, { score: 22, playedAt: "2026-01-06" });
    expect(next).toHaveLength(5);
    expect(next[0]?.playedAt).toBe("2026-01-06");
    expect(next.at(-1)?.playedAt).toBe("2026-01-02");
  });
});
