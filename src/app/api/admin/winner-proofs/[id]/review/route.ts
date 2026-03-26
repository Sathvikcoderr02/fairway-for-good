import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { reviewWinnerProof } from "@/lib/platform-data";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as {
      reviewStatus?: "approved" | "rejected";
      rejectionReason?: string;
    };
    if (!body.reviewStatus || !["approved", "rejected"].includes(body.reviewStatus)) {
      return NextResponse.json({ error: "reviewStatus must be approved or rejected." }, { status: 400 });
    }

    const proof = await reviewWinnerProof(id, body.reviewStatus, body.rejectionReason);
    return NextResponse.json({ proof }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not review proof.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
