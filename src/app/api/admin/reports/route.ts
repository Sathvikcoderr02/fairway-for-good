import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function GET() {
  if (!(await isAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        totals: { users: 0, activeSubscriptions: 0, donations: 0, payoutsPaid: 0 },
        drawStats: [],
      },
      { status: 200 },
    );
  }

  const [{ count: users }, { count: activeSubscriptions }, { data: donations }, { data: payouts }, { data: draws }] =
    await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }),
      supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("donations").select("amount"),
      supabase.from("payouts").select("status"),
      supabase.from("draw_results").select("draw_id,match_count,prize_amount"),
    ]);

  const donationTotal = (donations ?? []).reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
  const payoutsPaid = (payouts ?? []).filter((p) => p.status === "paid").length;

  return NextResponse.json(
    {
      totals: {
        users: users ?? 0,
        activeSubscriptions: activeSubscriptions ?? 0,
        donations: donationTotal,
        payoutsPaid,
      },
      drawStats: draws ?? [],
    },
    { status: 200 },
  );
}
