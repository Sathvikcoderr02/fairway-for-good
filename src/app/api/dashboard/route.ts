import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";
import { getUserDashboard } from "@/lib/platform-data";

export async function GET() {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getUserDashboard(user.userId);
  return NextResponse.json(data, { status: 200 });
}
