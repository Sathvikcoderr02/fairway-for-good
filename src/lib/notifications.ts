import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function queueEmailNotification(userId: string, template: string, metadata: Record<string, unknown>) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return { queued: true, demo: true };

  const { error } = await supabase.from("notification_logs").insert({
    user_id: userId,
    channel: "email",
    template,
    status: "queued",
    metadata,
  });
  if (error) throw new Error(error.message);
  return { queued: true };
}
