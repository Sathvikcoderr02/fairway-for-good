import { getSupabaseServerClient } from "@/lib/supabase-server";
import { getSession } from "@/lib/session";

export async function getSessionUser() {
  const session = await getSession();
  if (!session.userId) {
    return { authenticated: false, userId: "", role: "public" };
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { authenticated: true, userId: session.userId, role: session.role };
  }

  const { data } = await supabase.from("users").select("role").eq("id", session.userId).maybeSingle();
  const role = data?.role ?? "subscriber";
  return { authenticated: true, userId: session.userId, role };
}

export async function isAdminUser() {
  const user = await getSessionUser();
  return user.authenticated && user.role === "admin";
}

export async function hasActiveSubscription(userId: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return true;

  const { data } = await supabase
    .from("subscriptions")
    .select("status,renewal_date")
    .eq("user_id", userId)
    .in("status", ["active"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return false;
  if (!data.renewal_date) return true;
  return new Date(data.renewal_date).getTime() >= new Date().setHours(0, 0, 0, 0);
}
