import { NextResponse } from "next/server";

import { listPublicCharities } from "@/lib/platform-data";

export async function GET() {
  const charities = await listPublicCharities();
  return NextResponse.json({ charities }, { status: 200 });
}
