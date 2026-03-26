import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function GET() {
  if (!(await isAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ users: [] }, { status: 200 });

  const { data, error } = await supabase.from("users").select("id,email,full_name,role,created_at").order("created_at", {
    ascending: false,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ users: data ?? [] }, { status: 200 });
}
