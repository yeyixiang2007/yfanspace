import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";
const COOKIE_VALUE = "authenticated";

/** Verify the password against the ADMIN_PASSWORD environment variable. */
export function verifyPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return password === expected;
}

/** Set the admin session cookie. */
export async function setSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, COOKIE_VALUE, {
    httpOnly: true,
    secure: false, // Allow HTTP (behind Nginx proxy)
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/** Clear the admin session cookie. */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Check if the current request has a valid admin session. */
export function isAuthenticated(cookieHeader: string | undefined): boolean {
  if (!cookieHeader) return false;
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  return cookies.some((c) => c === `${COOKIE_NAME}=${COOKIE_VALUE}`);
}

/* ── API Key Auth (for Obsidian plugin / external sync) ── */

const API_KEY_HEADER = "x-api-key";

/** Verify an API key against the SYNC_API_KEY environment variable. */
export function verifyApiKey(key: string): boolean {
  const expected = process.env.SYNC_API_KEY;
  if (!expected) return false;
  return key === expected;
}

/** Extract and verify API key from a Request. Returns null if valid, or a Response if invalid. */
export function requireApiKey(request: Request): Response | null {
  const key = request.headers.get(API_KEY_HEADER);
  if (!key || !verifyApiKey(key)) {
    return Response.json({ error: "无效的 API Key" }, { status: 401 });
  }
  return null;
}
