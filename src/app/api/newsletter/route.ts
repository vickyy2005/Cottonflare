import { NextRequest, NextResponse } from "next/server";
import { addNewsletterEmail, getAllNewsletterAdmin } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const subscribers = await getAllNewsletterAdmin();
  return NextResponse.json({ subscribers });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email ?? "").trim();
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  await addNewsletterEmail(email);
  return NextResponse.json({
    success: true,
    message: "Subscribed to Cotton Flare updates!",
  });
}
