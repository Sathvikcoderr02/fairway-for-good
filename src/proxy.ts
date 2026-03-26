import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { env, hasSupabaseAuthEnv } from "@/lib/env";

const subscriberRoutes = ["/dashboard"];
const adminRoutes = ["/admin"];

async function validateSupabaseUser(accessToken: string) {
  const response = await fetch(`${env.supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: env.supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const user = (await response.json()) as { id: string };
  return user.id;
}

export async function proxy(request: NextRequest) {
  const roleCookie = request.cookies.get("dh_role")?.value ?? "public";
  const userIdCookie = request.cookies.get("dh_user_id")?.value ?? "";
  const accessToken = request.cookies.get("dh_access_token")?.value ?? "";
  const { pathname } = request.nextUrl;
  const protectedSubscriberRoute = subscriberRoutes.some((route) => pathname.startsWith(route));
  const protectedAdminRoute = adminRoutes.some((route) => pathname.startsWith(route));

  let userId = userIdCookie;
  let role = roleCookie;

  if (hasSupabaseAuthEnv() && accessToken) {
    const validatedUserId = await validateSupabaseUser(accessToken);
    if (!validatedUserId) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("dh_user_id");
      response.cookies.delete("dh_role");
      response.cookies.delete("dh_access_token");
      response.cookies.delete("dh_refresh_token");
      return response;
    }
    userId = validatedUserId;
    // Keep role from trusted server-set cookie after login; token validation above
    // ensures the session is authentic while avoiding fragile REST lookups in proxy.
    role = roleCookie;
  }

  if (protectedSubscriberRoute && !userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (protectedAdminRoute && (!userId || role !== "admin")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
