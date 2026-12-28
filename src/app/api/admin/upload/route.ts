import { NextRequest, NextResponse } from "next/server";
import { getAdminAccessToken, isAdminAuthenticated } from "@/lib/admin-auth";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured." },
      { status: 400 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No image file provided." },
      { status: 400 }
    );
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Only image files (JPG, PNG, WEBP) are allowed." },
      { status: 400 }
    );
  }

  const token = await getAdminAccessToken();
  const supabase = getSupabaseServerClient(token);
  if (!supabase) {
    return NextResponse.json(
      { error: "Failed to initialize Supabase client." },
      { status: 500 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `products/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const buffer = new Uint8Array(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 }
    );
  }

  const { data: pub } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return NextResponse.json({ url: pub.publicUrl });
}
