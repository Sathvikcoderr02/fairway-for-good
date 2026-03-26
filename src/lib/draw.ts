import type { DrawMode } from "@/lib/types";

const DRAW_SIZE = 5;
const SCORE_MIN = 1;
const SCORE_MAX = 45;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomUniqueNumbers(size: number): number[] {
  const set = new Set<number>();
  while (set.size < size) {
    set.add(randomInt(SCORE_MIN, SCORE_MAX));
  }
  return [...set].sort((a, b) => a - b);
}

export function generateDrawNumbers(mode: DrawMode, allUserScores: number[]): number[] {
  if (mode === "random" || allUserScores.length === 0) {
    return randomUniqueNumbers(DRAW_SIZE);
  }

  const frequencyMap = new Map<number, number>();
  for (const score of allUserScores) {
    frequencyMap.set(score, (frequencyMap.get(score) ?? 0) + 1);
  }

  const weighted = [...frequencyMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([score]) => score)
    .slice(0, DRAW_SIZE);

  const needed = DRAW_SIZE - weighted.length;
  if (needed <= 0) {
    return weighted.sort((a, b) => a - b);
  }

  const fallback = randomUniqueNumbers(DRAW_SIZE * 2).filter((n) => !weighted.includes(n)).slice(0, needed);
  return [...weighted, ...fallback].sort((a, b) => a - b);
}

export function countMatches(userNumbers: number[], drawNumbers: number[]): number {
  const drawSet = new Set(drawNumbers);
  return userNumbers.filter((n) => drawSet.has(n)).length;
}
