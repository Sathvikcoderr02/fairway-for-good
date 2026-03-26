import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { env } from "@/lib/env";
import { countMatches, generateDrawNumbers } from "@/lib/draw";
import { computePrizePool, computeWinnerSplits } from "@/lib/prize";
import { demoScoresByUser } from "@/lib/mock-data";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const cronSecret = request.headers.get("x-cron-secret");
  const cronAuthorized = Boolean(env.cronSecret && cronSecret === env.cronSecret);
  if (!cronAuthorized && !(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { mode?: "random" | "algorithmic"; totalPool?: number; rolloverIn?: number };
    const mode = body.mode ?? "random";
    const totalPool = body.totalPool ?? 10000;
    const rolloverIn = body.rolloverIn ?? 0;

    const supabase = getSupabaseServerClient();
    let userEntries = [...demoScoresByUser.entries()].map(([userId, scores]) => ({
      userId,
      numbers: scores.map((s) => s.score),
    }));

    const now = new Date();
    const drawMonth = now.getUTCMonth() + 1;
    const drawYear = now.getUTCFullYear();
    let drawId = `demo-${drawYear}-${drawMonth}`;

    if (supabase) {
      const { data: existingDraw } = await supabase
        .from("draws")
        .select("id,status")
        .eq("draw_month", drawMonth)
        .eq("draw_year", drawYear)
        .maybeSingle();

      if (existingDraw?.status === "published") {
        return NextResponse.json({ error: "Draw already published for this month." }, { status: 409 });
      }

      const { data: allScores } = await supabase.from("scores").select("user_id,score");
      const grouped = new Map<string, number[]>();
      for (const row of allScores ?? []) {
        grouped.set(row.user_id, [...(grouped.get(row.user_id) ?? []), row.score]);
      }
      userEntries = [...grouped.entries()].map(([userId, numbers]) => ({ userId, numbers }));

      if (existingDraw) {
        drawId = existingDraw.id;
      } else {
        const { data: created } = await supabase
          .from("draws")
          .insert({ draw_month: drawMonth, draw_year: drawYear, mode, status: "draft" })
          .select("id")
          .single();
        if (created?.id) drawId = created.id;
      }
    }

    const allScores = userEntries.flatMap((entry) => entry.numbers);
    const drawNumbers = generateDrawNumbers(mode, allScores);
    const pool = computePrizePool(totalPool, rolloverIn);

    const winners = { five: [] as string[], four: [] as string[], three: [] as string[] };
    for (const entry of userEntries) {
      const matches = countMatches(entry.numbers, drawNumbers);
      if (matches === 5) winners.five.push(entry.userId);
      if (matches === 4) winners.four.push(entry.userId);
      if (matches === 3) winners.three.push(entry.userId);
    }

    const payouts = computeWinnerSplits(pool, winners);
    if (supabase) {
      await supabase.from("draws").update({ status: "published", draw_numbers: drawNumbers, published_at: new Date().toISOString() }).eq("id", drawId);
      await supabase.from("prize_pools").upsert({
        draw_id: drawId,
        total_pool: pool.totalPool,
        pool_5: pool.fiveMatchPool,
        pool_4: pool.fourMatchPool,
        pool_3: pool.threeMatchPool,
        rollover_in: pool.rolloverIn,
        rollover_out: pool.rolloverOut,
      });
    }

    return NextResponse.json({ drawId, drawNumbers, mode, pool, winners, payouts }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Could not publish draw." }, { status: 400 });
  }
}
