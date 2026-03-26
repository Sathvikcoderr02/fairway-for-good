import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured." }, { status: 400 });

  const { id } = await params;
  const body = (await request.json()) as Partial<{ status: "active" | "inactive" | "canceled" | "past_due"; renewal_date: string }>;
  const { data, error } = await supabase.from("subscriptions").update(body).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ subscription: data }, { status: 200 });
}
