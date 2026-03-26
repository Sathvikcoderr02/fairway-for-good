import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { listAdminWinnerProofs } from "@/lib/platform-data";

export async function GET() {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const proofs = await listAdminWinnerProofs();
  return NextResponse.json({ proofs }, { status: 200 });
}
