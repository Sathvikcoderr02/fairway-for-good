import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";
import { listUserWinnerProofs, submitWinnerProof } from "@/lib/platform-data";

export async function GET() {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const proofs = await listUserWinnerProofs(user.userId);
  return NextResponse.json({ proofs }, { status: 200 });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { drawResultId?: string; fileUrl?: string };
    if (!body.drawResultId || !body.fileUrl) {
      return NextResponse.json({ error: "drawResultId and fileUrl are required." }, { status: 400 });
    }
    const proof = await submitWinnerProof(user.userId, body.drawResultId, body.fileUrl);
    return NextResponse.json({ proof }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not submit proof.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
