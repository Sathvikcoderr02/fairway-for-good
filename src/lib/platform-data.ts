import { computePrizePool } from "@/lib/prize";
import { insertRollingScore } from "@/lib/score";
import {
  demoAdminCharities,
  demoCharities,
  demoDrawResults,
  demoPayouts,
  demoScoresByUser,
  demoUserId,
  demoWinnerProofs,
} from "@/lib/mock-data";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { queueEmailNotification } from "@/lib/notifications";
import type { DrawMode, GolfScore } from "@/lib/types";

export async function addUserScore(userId: string, score: number, playedAt: string): Promise<GolfScore[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("add_score_with_rolling_limit", {
      p_user_id: userId,
      p_score: score,
      p_played_at: playedAt,
    });

    if (error) throw new Error(error.message);

    const normalized: GolfScore[] = (data ?? []).map((item: { score: number; played_at: string }) => ({
      score: item.score,
      playedAt: item.played_at,
    }));
    return normalized;
  }

  const existing = demoScoresByUser.get(userId) ?? [];
  const next = insertRollingScore(existing, { score, playedAt });
  demoScoresByUser.set(userId, next);
  return next;
}

export async function getUserDashboard(userId = demoUserId) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [
      { data: subscription },
      { data: scores },
      { data: pref },
      { data: charity },
      { data: drawResults },
      { data: payouts },
    ] = await Promise.all([
      supabase
        .from("subscriptions")
        .select("status,renewal_date,plan")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("scores").select("score,played_at").eq("user_id", userId).order("played_at", { ascending: false }).limit(5),
      supabase.from("user_charity_preferences").select("charity_id,contribution_percent").eq("user_id", userId).maybeSingle(),
      supabase.from("charities").select("id,name").limit(1),
      supabase.from("draw_results").select("id,prize_amount").eq("user_id", userId),
      supabase.from("payouts").select("status,draw_result_id"),
    ]);

    const resolvedCharity =
      charity?.find((c) => c.id === pref?.charity_id) ?? charity?.[0] ?? { id: "none", name: "No charity selected" };
    const winningResultIds = new Set((drawResults ?? []).map((r) => r.id));
    const relatedPayouts = (payouts ?? []).filter((p) => winningResultIds.has(p.draw_result_id));
    const totalWon = (drawResults ?? []).reduce((sum, row) => sum + Number(row.prize_amount ?? 0), 0);

    return {
      subscription: {
        status: subscription?.status ?? "inactive",
        renewalDate: subscription?.renewal_date ?? "-",
        plan: subscription?.plan ?? "monthly",
      },
      charity: {
        id: resolvedCharity.id,
        name: resolvedCharity.name,
        contributionPercent: Number(pref?.contribution_percent ?? 10),
      },
      participation: { totalDraws: drawResults?.length ?? 0, upcoming: 1 },
      winnings: {
        totalWon: Math.round(totalWon),
        pendingPayouts: relatedPayouts.filter((p) => p.status === "pending").length,
        paidPayouts: relatedPayouts.filter((p) => p.status === "paid").length,
      },
      scores: (scores ?? []).map((s) => ({ score: s.score, playedAt: s.played_at })),
    };
  }

  const scores = demoScoresByUser.get(userId) ?? [];
  const chosenCharity = demoCharities[0];

  return {
    subscription: { status: "active", renewalDate: "2026-04-26", plan: "monthly" },
    charity: chosenCharity,
    participation: { totalDraws: 12, upcoming: 1 },
    winnings: { totalWon: 1240, pendingPayouts: 1, paidPayouts: 2 },
    scores,
  };
}

export async function getAdminOverview() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [{ count: totalUsers }, { count: activeSubscribers }, { data: charities }] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }),
      supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("charities").select("id"),
    ]);

    const prizePool = computePrizePool((activeSubscribers ?? 0) * 49, 0);
    return {
      users: {
        total: totalUsers ?? 0,
        activeSubscribers: activeSubscribers ?? 0,
      },
      draws: {
        currentMonth: "March 2026",
        mode: "algorithmic" as DrawMode,
        status: "simulated",
        entries: activeSubscribers ?? 0,
      },
      pools: prizePool,
      charityContributionTotal: (charities?.length ?? 0) * 100,
    };
  }

  const activeUsers = demoScoresByUser.size;
  const prizePool = computePrizePool(12000, 2000);
  const charityContributionTotal = 8620;

  return {
    users: {
      total: activeUsers + 23,
      activeSubscribers: activeUsers + 12,
    },
    draws: {
      currentMonth: "March 2026",
      mode: "algorithmic" as DrawMode,
      status: "simulated",
      entries: 37,
    },
    pools: prizePool,
    charityContributionTotal,
  };
}

export async function getHomeSnapshot() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [{ count: activeSubscribers }, { data: donations }, { data: payouts }, { data: charities }, { count: users }] =
      await Promise.all([
        supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("donations").select("amount"),
        supabase.from("payouts").select("id,status"),
        supabase.from("charities").select("id,name,description,is_featured"),
        supabase.from("users").select("id", { count: "exact", head: true }),
      ]);

    const charityContribution = (donations ?? []).reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
    const paidWinners = (payouts ?? []).filter((p) => p.status === "paid").length;
    const featured = (charities ?? []).find((c) => c.is_featured) ?? charities?.[0];
    const target = Math.max(1000, charityContribution + 3000);
    const progressPercent = Math.min(100, Math.round((charityContribution / target) * 100));

    return {
      stats: {
        charityContribution: Math.round(charityContribution),
        paidWinners,
        activeSubscribers: activeSubscribers ?? 0,
      },
      featured: {
        name: featured?.name ?? "Community Charity",
        description: featured?.description ?? "Supporting impactful social causes through golf communities.",
        progressPercent,
      },
      users: users ?? 0,
    };
  }

  return {
    stats: { charityContribution: 8620, paidWinners: 28, activeSubscribers: 1240 },
    featured: {
      name: "Birdies For Better Health",
      description: "This month, subscribers are funding preventive care camps for under-served families.",
      progressPercent: 72,
    },
    users: 1263,
  };
}

export async function listAdminCharities() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("charities").select("*").order("name");
    if (error) throw new Error(error.message);
    return data ?? [];
  }
  return demoAdminCharities;
}

export async function createAdminCharity(input: {
  name: string;
  slug: string;
  description?: string;
  events?: string;
  is_featured?: boolean;
}) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("charities").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data;
  }

  const row = { id: `charity-${Date.now()}`, ...input };
  demoAdminCharities.push(row);
  return row;
}

export async function updateAdminCharity(
  id: string,
  input: Partial<{ name: string; slug: string; description: string; events: string; is_featured: boolean }>,
) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("charities").update(input).eq("id", id).select("*").single();
    if (error) throw new Error(error.message);
    return data;
  }

  const idx = demoAdminCharities.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Charity not found.");
  demoAdminCharities[idx] = { ...demoAdminCharities[idx], ...input };
  return demoAdminCharities[idx];
}

export async function deleteAdminCharity(id: string) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("charities").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const idx = demoAdminCharities.findIndex((c) => c.id === id);
  if (idx >= 0) {
    demoAdminCharities.splice(idx, 1);
  }
}

export async function listPublicCharities() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("charities").select("id,name,description,events,is_featured").order("name");
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  return demoAdminCharities.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    events: c.events,
    is_featured: c.is_featured ?? false,
  }));
}

export async function submitWinnerProof(userId: string, drawResultId: string, fileUrl: string) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: result } = await supabase
      .from("draw_results")
      .select("id,user_id")
      .eq("id", drawResultId)
      .maybeSingle();
    if (!result || result.user_id !== userId) {
      throw new Error("You can only submit proof for your own winning result.");
    }

    const { data, error } = await supabase
      .from("winner_proofs")
      .insert({ draw_result_id: drawResultId, file_url: fileUrl })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  const ownResult = demoDrawResults.find((r) => r.id === drawResultId && r.user_id === userId);
  if (!ownResult) throw new Error("Invalid draw result for proof.");
  const row = {
    id: `proof-${Date.now()}`,
    draw_result_id: drawResultId,
    file_url: fileUrl,
    review_status: "pending" as const,
  };
  demoWinnerProofs.push(row);
  return row;
}

export async function listUserWinnerProofs(userId: string) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("winner_proofs")
      .select("id,draw_result_id,file_url,review_status,rejection_reason")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  const ownResultIds = new Set(demoDrawResults.filter((r) => r.user_id === userId).map((r) => r.id));
  return demoWinnerProofs.filter((p) => ownResultIds.has(p.draw_result_id));
}

export async function listAdminWinnerProofs() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("winner_proofs")
      .select("id,draw_result_id,file_url,review_status,rejection_reason")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  }
  return demoWinnerProofs;
}

export async function reviewWinnerProof(
  proofId: string,
  reviewStatus: "approved" | "rejected",
  rejectionReason?: string,
) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: current } = await supabase.from("winner_proofs").select("draw_result_id").eq("id", proofId).maybeSingle();
    const { data: drawResult } = await supabase
      .from("draw_results")
      .select("user_id")
      .eq("id", current?.draw_result_id ?? "")
      .maybeSingle();
    const { data, error } = await supabase
      .from("winner_proofs")
      .update({
        review_status: reviewStatus,
        rejection_reason: reviewStatus === "rejected" ? rejectionReason ?? "Rejected by admin." : null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", proofId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    if (drawResult?.user_id) {
      await queueEmailNotification(drawResult.user_id, "winner_proof_reviewed", { reviewStatus });
    }
    return data;
  }

  const idx = demoWinnerProofs.findIndex((p) => p.id === proofId);
  if (idx === -1) throw new Error("Proof not found.");
  demoWinnerProofs[idx] = {
    ...demoWinnerProofs[idx],
    review_status: reviewStatus,
    rejection_reason: reviewStatus === "rejected" ? rejectionReason ?? "Rejected by admin." : undefined,
  };
  return demoWinnerProofs[idx];
}

export async function markPayoutPaid(payoutId: string) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("payouts")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", payoutId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  const idx = demoPayouts.findIndex((p) => p.id === payoutId);
  if (idx === -1) throw new Error("Payout not found.");
  demoPayouts[idx] = { ...demoPayouts[idx], status: "paid", paid_at: new Date().toISOString() };
  return demoPayouts[idx];
}

export async function listAdminPayouts() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("payouts").select("id,draw_result_id,status,paid_at").order("id", {
      ascending: false,
    });
    if (error) throw new Error(error.message);
    return data ?? [];
  }
  return demoPayouts;
}

export async function createIndependentDonation(userId: string, charityId: string, amount: number) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("donations")
      .insert({ user_id: userId, charity_id: charityId, amount, source: "independent" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  return { id: `don-${Date.now()}`, user_id: userId, charity_id: charityId, amount, source: "independent" };
}

export async function upsertCharityPreference(userId: string, charityId: string, contributionPercent: number) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("user_charity_preferences")
      .upsert({ user_id: userId, charity_id: charityId, contribution_percent: contributionPercent }, { onConflict: "user_id" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  return { user_id: userId, charity_id: charityId, contribution_percent: contributionPercent };
}
