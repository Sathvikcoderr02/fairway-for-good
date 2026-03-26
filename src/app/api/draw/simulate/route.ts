import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { generateDrawNumbers } from "@/lib/draw";
import type { DrawMode } from "@/lib/types";

export async function POST(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { mode?: DrawMode; allUserScores?: number[] };
    const mode = body.mode ?? "random";
    const allUserScores = body.allUserScores ?? [];

    const drawNumbers = generateDrawNumbers(mode, allUserScores);
    return NextResponse.json({ mode, drawNumbers }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Could not simulate draw." }, { status: 400 });
  }
}
