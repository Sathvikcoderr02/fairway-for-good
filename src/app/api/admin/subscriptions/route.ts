import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function GET() {
  if (!(await isAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ subscriptions: [] }, { status: 200 });

  const { data, error } = await supabase
    .from("subscriptions")
    .select("id,user_id,plan,status,renewal_date,stripe_subscription_id")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ subscriptions: data ?? [] }, { status: 200 });
}
