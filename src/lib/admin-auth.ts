import crypto from "crypto";
import { cookies } from "next/headers";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";

const COOKIE_NAME = "cf_admin_session";
const SUPABASE_TOKEN_COOKIE = "cf_sb_access_token";

function getSessionSecret(): string {
  return (
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "cotton-flare-local-dev-secret-2026"
  );
}

export function getAdminCredentials(): { email: string; password: string } {
  return {
    email: process.env.ADMIN_EMAIL || "admin@cottonflare.in",
    password: process.env.ADMIN_PASSWORD || "cottonflare-admin",
  };
}

export function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, role: "admin", iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function getAdminAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SUPABASE_TOKEN_COOKIE)?.value;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();

  if (isSupabaseConfigured()) {
    const sbToken = store.get(SUPABASE_TOKEN_COOKIE)?.value;
    if (!sbToken) return false;
    const supabase = getSupabaseServerClient(sbToken);
    if (!supabase) return false;
    const { data, error } = await supabase.auth.getUser(sbToken);
    if (error || !data.user) return false;
    return data.user.app_metadata?.role === "admin";
  }

  const token = store.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export { COOKIE_NAME, SUPABASE_TOKEN_COOKIE };
