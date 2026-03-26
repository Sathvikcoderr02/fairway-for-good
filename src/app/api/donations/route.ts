import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";
import { createIndependentDonation } from "@/lib/platform-data";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { charityId?: string; amount?: number };
    if (!body.charityId || typeof body.amount !== "number" || body.amount <= 0) {
      return NextResponse.json({ error: "charityId and positive amount are required." }, { status: 400 });
    }
    const donation = await createIndependentDonation(user.userId, body.charityId, body.amount);
    return NextResponse.json({ donation }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create donation.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
