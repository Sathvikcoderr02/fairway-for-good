import { NextResponse } from "next/server";

import { getSessionUser, hasActiveSubscription } from "@/lib/authorization";
import { addUserScore } from "@/lib/platform-data";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionActive = await hasActiveSubscription(user.userId);
    if (!subscriptionActive) {
      return NextResponse.json({ error: "Active subscription required." }, { status: 403 });
    }

    const body = (await request.json()) as { userId?: string; score?: number; playedAt?: string };
    if (typeof body.score !== "number" || !body.playedAt) {
      return NextResponse.json({ error: "score and playedAt are required." }, { status: 400 });
    }

    const next = await addUserScore(user.userId, body.score, body.playedAt);
    return NextResponse.json({ scores: next }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save score.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
