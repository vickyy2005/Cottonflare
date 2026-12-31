import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  SUPABASE_TOKEN_COOKIE,
  getAdminCredentials,
  isAdminAuthenticated,
  signAdminToken,
} from "@/lib/admin-auth";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    authMode: isSupabaseConfigured() ? "supabase" : "local",
  });
}

function isTransientAuthError(message: string, status?: number): boolean {
  const lower = message.toLowerCase();
  return (
    (typeof status === "number" && (status === 0 || status >= 500)) ||
    lower.includes("unexpected token") ||
    lower.includes("<!doctype") ||
    lower.includes("not valid json") ||
    lower.includes("fetch failed") ||
    lower.includes("network") ||
    lower.includes("timeout")
  );
}

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid login request payload." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase client is not configured." },
        { status: 500 }
      );
    }

    let data: Awaited<
      ReturnType<typeof supabase.auth.signInWithPassword>
    >["data"] | null = null;
    let error: Awaited<
      ReturnType<typeof supabase.auth.signInWithPassword>
    >["error"] | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        data = result.data;
        error = result.error;
        if (
          !error ||
          !isTransientAuthError(error.message || "", error.status)
        ) {
          break;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Auth request failed";
        error = {
          name: "AuthRetryableFetchError",
          message: msg,
          status: 503,
        } as typeof error;
        if (!isTransientAuthError(msg, 503)) {
          break;
        }
      }

      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }

    if (error || !data?.session || !data?.user) {
      const rawMsg = error?.message || "Invalid Supabase admin email or password.";
      const transient = isTransientAuthError(rawMsg, error?.status);
      return NextResponse.json(
        {
          error: transient
            ? "Temporary connection issue with the authentication server. Please click Sign In again."
            : rawMsg,
        },
        { status: transient ? 503 : 401 }
      );
    }

    if (data.user.app_metadata?.role !== "admin") {
      return NextResponse.json(
        { error: "This account does not have admin role permissions." },
        { status: 403 }
      );
    }

    const res = NextResponse.json({
      authenticated: true,
      email: data.user.email,
      authMode: "supabase",
    });
    res.cookies.set(SUPABASE_TOKEN_COOKIE, data.session.access_token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  const creds = getAdminCredentials();
  if (email !== creds.email || password !== creds.password) {
    return NextResponse.json(
      { error: "Invalid admin email or password." },
      { status: 401 }
    );
  }

  const token = signAdminToken(email);
  const res = NextResponse.json({
    authenticated: true,
    email,
    authMode: "local",
  });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(COOKIE_NAME);
  res.cookies.delete(SUPABASE_TOKEN_COOKIE);
  return res;
}
