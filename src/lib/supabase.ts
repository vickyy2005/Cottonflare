import { createClient } from "@supabase/supabase-js";

function cleanEnv(val?: string): string | undefined {
  const cleaned = val?.trim().replace(/^["']|["']$/g, "");
  return cleaned || undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      (cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
        cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY))
  );
}

export function getSupabaseAnonKey(): string | undefined {
  return (
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );
}

export function getSupabaseBrowserClient() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey);
}

export function getSupabaseServerClient(accessToken?: string) {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });
}

export function getSupabaseAdminClient() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey =
    cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) || getSupabaseAnonKey();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
