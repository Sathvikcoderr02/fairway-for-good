import type { GolfScore } from "@/lib/types";

const SCORE_MIN = 1;
const SCORE_MAX = 45;
const MAX_RECENT_SCORES = 5;

export function validateScore(input: GolfScore): void {
  if (!Number.isInteger(input.score)) {
    throw new Error("Score must be an integer.");
  }

  if (input.score < SCORE_MIN || input.score > SCORE_MAX) {
    throw new Error("Score must be between 1 and 45.");
  }

  if (!input.playedAt || Number.isNaN(Date.parse(input.playedAt))) {
    throw new Error("A valid score date is required.");
  }
}

export function insertRollingScore(existing: GolfScore[], incoming: GolfScore): GolfScore[] {
  validateScore(incoming);

  const combined = [...existing, incoming]
    .sort((a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime())
    .slice(-MAX_RECENT_SCORES);

  return combined.sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime());
}
