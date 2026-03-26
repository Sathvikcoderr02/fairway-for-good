import type { GolfScore } from "@/lib/types";

export const demoUserId = "demo-user-1";

export const demoScoresByUser = new Map<string, GolfScore[]>([
  [
    demoUserId,
    [
      { score: 35, playedAt: "2026-03-26" },
      { score: 31, playedAt: "2026-03-18" },
      { score: 38, playedAt: "2026-03-10" },
      { score: 29, playedAt: "2026-02-28" },
      { score: 33, playedAt: "2026-02-22" },
    ],
  ],
]);

export const demoCharities = [
  { id: "charity-1", name: "Birdies For Better Health", contributionPercent: 18 },
  { id: "charity-2", name: "Fairway Future Foundation", contributionPercent: 12 },
];

export const demoAdminCharities: Array<{
  id: string;
  name: string;
  slug: string;
  description?: string;
  events?: string;
  is_featured?: boolean;
}> = [
  {
    id: "charity-1",
    name: "Birdies For Better Health",
    slug: "birdies-for-better-health",
    description: "Healthcare support for underserved regions.",
    events: "April Golf Day, Jaipur",
    is_featured: true,
  },
  {
    id: "charity-2",
    name: "Fairway Future Foundation",
    slug: "fairway-future-foundation",
    description: "Education and scholarships through golf-led campaigns.",
    events: "Scholarship Drive, Delhi",
    is_featured: false,
  },
];

export const demoDrawResults = [
  { id: "dr-1", draw_id: "draw-2026-03", user_id: demoUserId, match_count: 4, prize_amount: 620 },
  { id: "dr-2", draw_id: "draw-2026-02", user_id: demoUserId, match_count: 3, prize_amount: 320 },
];

export const demoWinnerProofs: Array<{
  id: string;
  draw_result_id: string;
  file_url: string;
  review_status: "pending" | "approved" | "rejected";
  rejection_reason?: string;
}> = [];

export const demoPayouts: Array<{
  id: string;
  draw_result_id: string;
  status: "pending" | "paid";
  paid_at?: string;
}> = [
  { id: "payout-1", draw_result_id: "dr-1", status: "pending" },
  { id: "payout-2", draw_result_id: "dr-2", status: "paid", paid_at: "2026-03-04T12:00:00Z" },
];
