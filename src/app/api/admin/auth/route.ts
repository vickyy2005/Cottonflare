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

export async function POST(req: NextRequest) {
  const body = await req.json();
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Invalid Supabase admin email or password." },
        { status: 401 }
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
