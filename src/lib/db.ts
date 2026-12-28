import fs from "fs";
import path from "path";
import crypto from "crypto";
import { INITIAL_STORE_DATA } from "@/lib/seed";
import {
  getSupabaseAdminClient,
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { getAdminAccessToken } from "@/lib/admin-auth";
import {
  Category,
  ContactMessage,
  Order,
  OrderStatus,
  Product,
  StoreDatabase,
  StoreSettings,
} from "@/types/store";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

function ensureLocalDb(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_STORE_DATA, null, 2), "utf-8");
    return structuredClone(INITIAL_STORE_DATA);
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_STORE_DATA, null, 2), "utf-8");
    return structuredClone(INITIAL_STORE_DATA);
  }
}

function saveLocalDb(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
}

function mapProductFromSupabase(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    price: Number(row.price),
    originalPrice: Number(row.original_price ?? row.price),
    discountPercent: Number(row.discount_percent ?? 0),
    categorySlug: String(row.category_slug),
    sectionTag: (row.section_tag as Product["sectionTag"]) ?? "catalogue",
    image: String(row.image),
    images: Array.isArray(row.images) ? (row.images as string[]) : [String(row.image)],
    variants: Array.isArray(row.variants) ? (row.variants as string[]) : ["Standard"],
    specs: Array.isArray(row.specs)
      ? (row.specs as { label: string; value: string }[])
      : undefined,
    highlights: Array.isArray(row.highlights)
      ? (row.highlights as string[])
      : undefined,
    stock: Number(row.stock ?? 0),
    isBestSeller: Boolean(row.is_best_seller),
    isActive: row.is_active !== false,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function getStoreData(): Promise<{
  categories: Category[];
  products: Product[];
  reviews: StoreDatabase["reviews"];
  settings: StoreSettings;
  backendMode: "supabase" | "local";
}> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const [{ data: cats }, { data: prods }] = await Promise.all([
        supabase.from("categories").select("*").order("sort_order", { ascending: true }),
        supabase.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }),
      ]);
      if (cats && cats.length > 0 && prods && prods.length > 0) {
        return {
          categories: cats.map((c) => ({
            id: String(c.id),
            name: String(c.name),
            slug: String(c.slug),
            image: String(c.image),
            sortOrder: Number(c.sort_order ?? 0),
          })),
          products: prods.map((p) => mapProductFromSupabase(p)),
          reviews: INITIAL_STORE_DATA.reviews,
          settings: INITIAL_STORE_DATA.settings,
          backendMode: "supabase",
        };
      }
    }
  }

  const db = ensureLocalDb();
  return {
    categories: db.categories.sort((a, b) => a.sortOrder - b.sortOrder),
    products: db.products.filter((p) => p.isActive),
    reviews: db.reviews,
    settings: db.settings,
    backendMode: "local",
  };
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const token = await getAdminAccessToken();
    const supabase = getSupabaseServerClient(token) || getSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return data.map((p) => mapProductFromSupabase(p));
    }
  }
  return ensureLocalDb().products;
}

export async function createProduct(
  input: Omit<Product, "id" | "createdAt" | "discountPercent">
): Promise<Product> {
  const discountPercent =
    input.originalPrice > input.price
      ? Math.round(((input.originalPrice - input.price) / input.originalPrice) * 100)
      : 0;

  const newProduct: Product = {
    ...input,
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    discountPercent,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const token = await getAdminAccessToken();
    const supabase = getSupabaseServerClient(token);
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .insert({
          name: newProduct.name,
          slug: newProduct.slug,
          description: newProduct.description,
          price: newProduct.price,
          original_price: newProduct.originalPrice,
          discount_percent: discountPercent,
          category_slug: newProduct.categorySlug,
          section_tag: newProduct.sectionTag,
          image: newProduct.image,
          images: newProduct.images,
          variants: newProduct.variants,
          specs: newProduct.specs ?? [],
          highlights: newProduct.highlights ?? [],
          stock: newProduct.stock,
          is_best_seller: newProduct.isBestSeller,
          is_active: newProduct.isActive,
        })
        .select("*")
        .single();
      if (error) {
        throw new Error(`Supabase createProduct error: ${error.message}`);
      }
      if (data) return mapProductFromSupabase(data);
    }
  }

  const db = ensureLocalDb();
  db.products.unshift(newProduct);
  saveLocalDb(db);
  return newProduct;
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const token = await getAdminAccessToken();
    const supabase = getSupabaseServerClient(token);
    if (supabase) {
      const payload: Record<string, unknown> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.price !== undefined) payload.price = updates.price;
      if (updates.originalPrice !== undefined) payload.original_price = updates.originalPrice;
      if (updates.stock !== undefined) payload.stock = updates.stock;
      if (updates.categorySlug !== undefined) payload.category_slug = updates.categorySlug;
      if (updates.sectionTag !== undefined) payload.section_tag = updates.sectionTag;
      if (updates.isBestSeller !== undefined) payload.is_best_seller = updates.isBestSeller;
      if (updates.isActive !== undefined) payload.is_active = updates.isActive;
      if (updates.image !== undefined) payload.image = updates.image;
      if (updates.variants !== undefined) payload.variants = updates.variants;
      if (updates.images !== undefined) payload.images = updates.images;
      if (updates.specs !== undefined) payload.specs = updates.specs;
      if (updates.highlights !== undefined) payload.highlights = updates.highlights;
      if (
        updates.price !== undefined &&
        updates.originalPrice !== undefined &&
        updates.originalPrice > updates.price
      ) {
        payload.discount_percent = Math.round(
          ((updates.originalPrice - updates.price) / updates.originalPrice) * 100
        );
      }
      const { data, error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();
      if (error) {
        throw new Error(`Supabase updateProduct error: ${error.message}`);
      }
      if (data) return mapProductFromSupabase(data);
      return null;
    }
  }

  const db = ensureLocalDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const merged = { ...db.products[idx], ...updates };
  merged.discountPercent =
    merged.originalPrice > merged.price
      ? Math.round(((merged.originalPrice - merged.price) / merged.originalPrice) * 100)
      : 0;
  db.products[idx] = merged;
  saveLocalDb(db);
  return merged;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const token = await getAdminAccessToken();
    const supabase = getSupabaseServerClient(token);
    if (supabase) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        throw new Error(`Supabase deleteProduct error: ${error.message}`);
      }
      return true;
    }
  }
  const db = ensureLocalDb();
  const prevLen = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  saveLocalDb(db);
  return db.products.length < prevLen;
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await getAllProductsAdmin();
  return products.find((p) => p.id === id);
}

export async function createPendingOrder(order: Order): Promise<Order> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data: insertedOrder, error } = await supabase
        .from("orders")
        .insert({
          order_number: order.orderNumber,
          customer_name: order.customerName,
          customer_email: order.customerEmail,
          customer_phone: order.customerPhone,
          shipping_address: order.shippingAddress,
          city: order.city,
          state: order.state,
          pincode: order.pincode,
          subtotal: order.subtotal,
          discount: order.discount,
          shipping_fee: order.shippingFee,
          total_amount: order.totalAmount,
          status: order.status,
          payment_status: order.paymentStatus,
          payment_method: order.paymentMethod,
          razorpay_order_id: order.razorpayOrderId,
          notes: order.notes ?? null,
        })
        .select("*")
        .single();

      if (error || !insertedOrder) {
        console.error("Supabase createPendingOrder error:", error);
        throw new Error(
          error?.message || "Failed to save order to database."
        );
      }

      const { error: itemsError } = await supabase.from("order_items").insert(
        order.items.map((item) => ({
          order_id: insertedOrder.id,
          product_id: item.productId,
          product_name: item.productName,
          product_image: item.productImage,
          variant: item.variant,
          custom_note: item.customNote ?? null,
          quantity: item.quantity,
          unit_price: item.unitPrice,
        }))
      );
      if (itemsError) {
        console.error("Supabase order_items insert error:", itemsError);
        throw new Error(itemsError.message);
      }
      return { ...order, id: String(insertedOrder.id) };
    }
    throw new Error("Database admin client unavailable.");
  }

  const db = ensureLocalDb();
  db.orders.unshift(order);
  saveLocalDb(db);
  return order;
}

export async function markOrderPaidByRazorpayOrderId(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  paymentMethod = "Razorpay"
): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data: existing, error: fetchError } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("razorpay_order_id", razorpayOrderId)
        .single();

      if (fetchError) {
        console.error("Supabase markOrderPaid lookup error:", fetchError);
        return null;
      }

      if (existing) {
        if (existing.payment_status !== "PAID") {
          const { error: updateError } = await supabase
            .from("orders")
            .update({
              status: "PAID",
              payment_status: "PAID",
              razorpay_payment_id: razorpayPaymentId,
              payment_method: paymentMethod,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id);

          if (updateError) {
            console.error("Supabase markOrderPaid update error:", updateError);
            throw new Error(updateError.message);
          }

          for (const item of existing.order_items ?? []) {
            await supabase.rpc("decrement_product_stock", {
              p_product_id: item.product_id,
              p_qty: item.quantity,
            });
          }
        }
        return mapSupabaseOrder(existing, "PAID");
      }
      return null;
    }
  }

  const db = ensureLocalDb();
  const order = db.orders.find((o) => o.razorpayOrderId === razorpayOrderId);
  if (!order) return null;

  if (order.paymentStatus !== "PAID") {
    order.status = "PAID";
    order.paymentStatus = "PAID";
    order.razorpayPaymentId = razorpayPaymentId;
    order.paymentMethod = paymentMethod;
    order.updatedAt = new Date().toISOString();

    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }
    saveLocalDb(db);
  }
  return order;
}

function mapSupabaseOrder(row: Record<string, unknown>, overrideStatus?: OrderStatus): Order {
  const rawItems = Array.isArray(row.order_items)
    ? (row.order_items as Record<string, unknown>[])
    : [];
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: String(row.shipping_address),
    city: String(row.city),
    state: String(row.state),
    pincode: String(row.pincode),
    items: rawItems.map((i) => ({
      productId: String(i.product_id ?? ""),
      productName: String(i.product_name),
      productImage: String(i.product_image),
      variant: String(i.variant ?? "Standard"),
      quantity: Number(i.quantity),
      unitPrice: Number(i.unit_price),
    })),
    subtotal: Number(row.subtotal),
    discount: Number(row.discount ?? 0),
    shippingFee: Number(row.shipping_fee ?? 0),
    totalAmount: Number(row.total_amount),
    status: overrideStatus ?? (row.status as OrderStatus),
    paymentStatus: (row.payment_status as Order["paymentStatus"]) ?? "CREATED",
    paymentMethod: String(row.payment_method ?? "Razorpay"),
    razorpayOrderId: String(row.razorpay_order_id ?? ""),
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : undefined,
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

export async function getAllOrdersAdmin(): Promise<Order[]> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      if (data) return data.map((r) => mapSupabaseOrder(r));
    }
  }
  return ensureLocalDb().orders;
}

export async function findOrderForTracking(query: string): Promise<Order | null> {
  const clean = query.trim().toLowerCase();
  if (!clean) return null;
  const orders = await getAllOrdersAdmin();
  return (
    orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === clean ||
        o.customerEmail.toLowerCase() === clean ||
        o.customerPhone.replace(/\s+/g, "").endsWith(clean.replace(/\s+/g, ""))
    ) ?? null
  );
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("*, order_items(*)")
        .single();
      if (!error && data) return mapSupabaseOrder(data);
    }
  }
  const db = ensureLocalDb();
  const order = db.orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  saveLocalDb(db);
  return order;
}

export async function addNewsletterEmail(email: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      await supabase.from("newsletter_subscribers").upsert({ email }, { onConflict: "email" });
      return;
    }
  }
  const db = ensureLocalDb();
  if (!db.newsletter.some((n) => n.email.toLowerCase() === email.toLowerCase())) {
    db.newsletter.push({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email,
      createdAt: new Date().toISOString(),
    });
    saveLocalDb(db);
  }
}

export async function addContactMessage(
  msg: Omit<ContactMessage, "id" | "createdAt">
): Promise<ContactMessage> {
  const entry: ContactMessage = {
    ...msg,
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("contact_messages")
        .insert({
          name: msg.name,
          email: msg.email,
          subject: msg.subject,
          message: msg.message,
        })
        .select("*")
        .single();
      if (!error && data) {
        return {
          id: String(data.id),
          name: String(data.name),
          email: String(data.email),
          subject: String(data.subject),
          message: String(data.message),
          createdAt: String(data.created_at),
        };
      }
    }
  }

  const db = ensureLocalDb();
  db.contacts.unshift(entry);
  saveLocalDb(db);
  return entry;
}

export async function getAllContactsAdmin(): Promise<ContactMessage[]> {
  return ensureLocalDb().contacts;
}

export async function getAllNewsletterAdmin() {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data } = await supabase
        .from("newsletter_subscribers")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        return data.map((row) => ({
          id: String(row.id),
          email: String(row.email),
          createdAt: String(row.created_at),
        }));
      }
    }
  }
  return ensureLocalDb().newsletter;
}
