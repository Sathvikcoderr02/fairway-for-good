import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { markPayoutPaid } from "@/lib/platform-data";

export async function PATCH(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const payout = await markPayoutPaid(id);
    return NextResponse.json({ payout }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not mark payout paid.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
