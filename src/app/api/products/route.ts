import { NextRequest, NextResponse } from "next/server";
import { createProduct, getAllProductsAdmin } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getAllProductsAdmin();
    return NextResponse.json({ products });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load products";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice ?? price);
    const stock = Number(body.stock ?? 20);

    if (!name || Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: "Invalid product details" },
        { status: 400 }
      );
    }

    const slug =
      String(body.slug ?? "").trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);

    const image = String(body.image || "/images/sunflower-bundle.jpg");
    const product = await createProduct({
      name,
      slug,
      description: String(body.description ?? ""),
      price,
      originalPrice: originalPrice >= price ? originalPrice : price,
      categorySlug: String(body.categorySlug || "jumbo-bouquets"),
      sectionTag: body.sectionTag || "catalogue",
      image,
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : [image],
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants
          : ["Standard Wrap"],
      stock: Number.isNaN(stock) ? 20 : Math.max(0, stock),
      isBestSeller: Boolean(body.isBestSeller),
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
