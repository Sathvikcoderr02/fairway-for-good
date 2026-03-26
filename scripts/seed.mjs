import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRole) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.");
}

const supabase = createClient(url, serviceRole, { auth: { persistSession: false } });

async function seed() {
  const { data: authUsersData, error: authUsersError } = await supabase.auth.admin.listUsers();
  if (authUsersError) throw authUsersError;
  if (!authUsersData.users.length) {
    const fallbackEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@fairwayforgood.app";
    const fallbackPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345!";
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: fallbackEmail,
      password: fallbackPassword,
      email_confirm: true,
      user_metadata: { full_name: "Platform Admin" },
    });
    if (createError || !created.user) {
      throw createError ?? new Error("Failed to create default auth user.");
    }
    authUsersData.users = [created.user];
  }

  const firstUser = authUsersData.users[0];
  const userId = firstUser.id;
  const userEmail = firstUser.email ?? "admin@example.com";

  await supabase.from("users").upsert(
    { id: userId, email: userEmail, full_name: "Platform Admin", role: "admin" },
    { onConflict: "id" },
  );

  const charities = [
    {
      name: "Birdies For Better Health",
      slug: "birdies-for-better-health",
      description: "Healthcare support for underserved regions.",
      events: "April Golf Day, Jaipur",
      is_featured: true,
    },
    {
      name: "Fairway Future Foundation",
      slug: "fairway-future-foundation",
      description: "Education and scholarships through golf-led campaigns.",
      events: "Scholarship Drive, Delhi",
      is_featured: false,
    },
    {
      name: "Greens For Earth",
      slug: "greens-for-earth",
      description: "Environment restoration through golf community campaigns.",
      events: "Tree Golf Marathon, Bengaluru",
      is_featured: false,
    },
  ];

  await supabase.from("charities").upsert(charities, { onConflict: "slug" });

  const { data: charityRows, error: charityError } = await supabase.from("charities").select("id").limit(1);
  if (charityError || !charityRows?.[0]?.id) throw charityError ?? new Error("No charities found after seed.");
  const charityId = charityRows[0].id;

  await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      plan: "monthly",
      status: "active",
      renewal_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
    },
    { onConflict: "user_id" },
  );

  await supabase.from("user_charity_preferences").upsert(
    { user_id: userId, charity_id: charityId, contribution_percent: 15 },
    { onConflict: "user_id" },
  );

  const scores = [35, 31, 38, 29, 33];
  const base = new Date();
  for (let i = 0; i < scores.length; i += 1) {
    const playedAt = new Date(base.getTime() - i * 1000 * 60 * 60 * 24 * 7).toISOString().slice(0, 10);
    await supabase.rpc("add_score_with_rolling_limit", { p_user_id: userId, p_score: scores[i], p_played_at: playedAt });
  }

  console.log("Seed completed.");
  console.log(`Admin user: ${userEmail} (${userId})`);
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
