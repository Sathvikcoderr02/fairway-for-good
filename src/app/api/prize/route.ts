import { NextResponse } from "next/server";

import { computePrizePool, computeWinnerSplits } from "@/lib/prize";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      totalPool?: number;
      rolloverIn?: number;
      winners?: { five: string[]; four: string[]; three: string[] };
    };

    if (typeof body.totalPool !== "number" || !body.winners) {
      return NextResponse.json({ error: "totalPool and winners are required." }, { status: 400 });
    }

    const pool = computePrizePool(body.totalPool, body.rolloverIn ?? 0);
    const payouts = computeWinnerSplits(pool, body.winners);

    return NextResponse.json({ pool, payouts }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Could not calculate prizes." }, { status: 400 });
  }
}
