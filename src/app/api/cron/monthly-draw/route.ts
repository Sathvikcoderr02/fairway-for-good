import { NextResponse } from "next/server";

import { env } from "@/lib/env";

export async function POST(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  if (!env.cronSecret || auth !== `Bearer ${env.cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized cron request." }, { status: 401 });
  }

  const baseUrl = new URL(request.url).origin;
  const publishResponse = await fetch(`${baseUrl}/api/draw/publish`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-cron-secret": env.cronSecret,
    },
    body: JSON.stringify({ mode: "algorithmic" }),
  });

  const payload = await publishResponse.json();
  return NextResponse.json({ ok: publishResponse.ok, payload }, { status: publishResponse.ok ? 200 : 400 });
}
