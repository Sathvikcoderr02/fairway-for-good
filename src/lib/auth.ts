import { cookies } from "next/headers";

import type { UserRole } from "@/lib/types";

export async function getCurrentRole(): Promise<UserRole> {
  const cookieStore = await cookies();
  const value = cookieStore.get("dh_role")?.value;
  if (value === "admin" || value === "subscriber") {
    return value;
  }
  return "public";
}
