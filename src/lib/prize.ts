import type { MatchWinners, PrizePool } from "@/lib/types";

const FIVE_POOL_SHARE = 0.4;
const FOUR_POOL_SHARE = 0.35;
const THREE_POOL_SHARE = 0.25;
const MIN_CHARITY_PERCENTAGE = 10;

export function computePrizePool(totalPool: number, rolloverIn = 0): PrizePool {
  const netPool = totalPool + rolloverIn;
  return {
    totalPool: netPool,
    fiveMatchPool: netPool * FIVE_POOL_SHARE,
    fourMatchPool: netPool * FOUR_POOL_SHARE,
    threeMatchPool: netPool * THREE_POOL_SHARE,
    rolloverIn,
    rolloverOut: 0,
  };
}

export function computeWinnerSplits(pool: PrizePool, winners: MatchWinners): Record<string, number> {
  const payouts: Record<string, number> = {};

  const split = (userIds: string[], amount: number) => {
    if (userIds.length === 0) return;
    const share = amount / userIds.length;
    for (const userId of userIds) {
      payouts[userId] = (payouts[userId] ?? 0) + share;
    }
  };

  split(winners.five, pool.fiveMatchPool);
  split(winners.four, pool.fourMatchPool);
  split(winners.three, pool.threeMatchPool);

  if (winners.five.length === 0) {
    pool.rolloverOut = pool.fiveMatchPool;
  }

  return payouts;
}

export function validateCharityPercentage(value: number): void {
  if (value < MIN_CHARITY_PERCENTAGE || value > 100) {
    throw new Error("Charity contribution must be between 10% and 100%.");
  }
}
