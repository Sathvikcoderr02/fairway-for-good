import { cookies } from "next/headers";

const USER_ID_COOKIE = "dh_user_id";
const ROLE_COOKIE = "dh_role";
const ACCESS_TOKEN_COOKIE = "dh_access_token";
const REFRESH_TOKEN_COOKIE = "dh_refresh_token";
const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
};

export async function getSession() {
  const store = await cookies();
  return {
    userId: store.get(USER_ID_COOKIE)?.value ?? "",
    role: store.get(ROLE_COOKIE)?.value ?? "public",
  };
}

export async function setSession(userId: string, role: string) {
  const store = await cookies();
  store.set(USER_ID_COOKIE, userId, cookieOptions);
  store.set(ROLE_COOKIE, role, cookieOptions);
}

export async function setAuthTokens(accessToken: string, refreshToken: string) {
  const store = await cookies();
  store.set(ACCESS_TOKEN_COOKIE, accessToken, cookieOptions);
  store.set(REFRESH_TOKEN_COOKIE, refreshToken, cookieOptions);
}

export async function getAccessToken() {
  const store = await cookies();
  return store.get(ACCESS_TOKEN_COOKIE)?.value ?? "";
}

export async function clearSession() {
  const store = await cookies();
  store.delete(USER_ID_COOKIE);
  store.delete(ROLE_COOKIE);
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(REFRESH_TOKEN_COOKIE);
}
