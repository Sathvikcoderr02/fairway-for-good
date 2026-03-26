import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";
import { upsertCharityPreference } from "@/lib/platform-data";
import { validateCharityPercentage } from "@/lib/prize";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { charityId?: string; contributionPercent?: number };
    if (!body.charityId || typeof body.contributionPercent !== "number") {
      return NextResponse.json({ error: "charityId and contributionPercent are required." }, { status: 400 });
    }
    validateCharityPercentage(body.contributionPercent);
    const preference = await upsertCharityPreference(user.userId, body.charityId, body.contributionPercent);
    return NextResponse.json({ preference }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save preference.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
