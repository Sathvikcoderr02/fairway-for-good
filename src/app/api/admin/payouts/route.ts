import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { listAdminPayouts } from "@/lib/platform-data";

export async function GET() {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const payouts = await listAdminPayouts();
  return NextResponse.json({ payouts }, { status: 200 });
}
