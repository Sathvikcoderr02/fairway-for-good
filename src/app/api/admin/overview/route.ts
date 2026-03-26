import { NextResponse } from "next/server";

import { getAdminOverview } from "@/lib/platform-data";

export async function GET() {
  const data = await getAdminOverview();
  return NextResponse.json(data, { status: 200 });
}
