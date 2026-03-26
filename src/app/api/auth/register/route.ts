import { NextResponse } from "next/server";

import { getSupabaseAuthClient } from "@/lib/supabase-auth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { setAuthTokens, setSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string; fullName?: string };
    if (!body.email || !body.password) {
      return NextResponse.json({ error: "email and password are required." }, { status: 400 });
    }

    const authClient = getSupabaseAuthClient();
    const dbClient = getSupabaseServerClient();

    if (!authClient) {
      await setSession("demo-user-1", "subscriber");
      return NextResponse.json({ userId: "demo-user-1", role: "subscriber", demo: true }, { status: 200 });
    }

    const { data, error } = await authClient.auth.signUp({
      email: body.email,
      password: body.password,
    });
    if (error || !data.user) {
      return NextResponse.json({ error: error?.message ?? "Signup failed." }, { status: 400 });
    }

    const role = "subscriber";
    if (dbClient) {
      await dbClient.from("users").upsert(
        {
          id: data.user.id,
          email: body.email,
          full_name: body.fullName ?? null,
          role,
        },
        { onConflict: "id" },
      );
    }

    await setSession(data.user.id, role);
    if (data.session?.access_token && data.session?.refresh_token) {
      await setAuthTokens(data.session.access_token, data.session.refresh_token);
    }
    return NextResponse.json({ userId: data.user.id, role }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Could not register user." }, { status: 500 });
  }
}
