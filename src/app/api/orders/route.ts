import { NextRequest, NextResponse } from "next/server";
import { findOrderForTracking, getAllOrdersAdmin } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const track = req.nextUrl.searchParams.get("track");
  if (track) {
    const order = await findOrderForTracking(track);
    if (!order) {
      return NextResponse.json(
        { error: "No order found matching that Order ID, email, or phone." },
        { status: 404 }
      );
    }
    return NextResponse.json({ order });
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getAllOrdersAdmin();
  return NextResponse.json({ orders });
}
