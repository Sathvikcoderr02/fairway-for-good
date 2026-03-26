export type UserRole = "public" | "subscriber" | "admin";

export type SubscriptionPlan = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "inactive" | "canceled" | "past_due";

export interface GolfScore {
  score: number;
  playedAt: string;
}

export type DrawMode = "random" | "algorithmic";
export type DrawStatus = "draft" | "simulated" | "published";

export interface DrawNumbers {
  numbers: number[];
}

export interface PrizePool {
  totalPool: number;
  fiveMatchPool: number;
  fourMatchPool: number;
  threeMatchPool: number;
  rolloverIn: number;
  rolloverOut: number;
}

export interface MatchWinners {
  five: string[];
  four: string[];
  three: string[];
}
