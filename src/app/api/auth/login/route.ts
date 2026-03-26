import { NextResponse } from "next/server";

import { getSupabaseAuthClient } from "@/lib/supabase-auth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { setAuthTokens, setSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    if (!body.email || !body.password) {
      return NextResponse.json({ error: "email and password are required." }, { status: 400 });
    }

    const authClient = getSupabaseAuthClient();
    const dbClient = getSupabaseServerClient();

    if (!authClient) {
      const role = body.email.includes("admin") ? "admin" : "subscriber";
      await setSession("demo-user-1", role);
      return NextResponse.json({ userId: "demo-user-1", role, demo: true }, { status: 200 });
    }

    const { data, error } = await authClient.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });
    if (error || !data.user) {
      return NextResponse.json({ error: error?.message ?? "Login failed." }, { status: 401 });
    }

    let role = "subscriber";
    if (dbClient) {
      const { data: userRecord } = await dbClient.from("users").select("role").eq("id", data.user.id).maybeSingle();
      role = userRecord?.role ?? "subscriber";
    }

    await setSession(data.user.id, role);
    if (data.session?.access_token && data.session?.refresh_token) {
      await setAuthTokens(data.session.access_token, data.session.refresh_token);
    }
    return NextResponse.json({ userId: data.user.id, role }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Could not log in." }, { status: 500 });
  }
}
