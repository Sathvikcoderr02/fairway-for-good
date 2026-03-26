import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";

export async function GET() {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  return NextResponse.json(
    {
      authenticated: true,
      userId: user.userId,
      role: user.role,
    },
    { status: 200 },
  );
}
