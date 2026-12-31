"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Product } from "@/types/store";
import { formatINR } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

const STUDIO_IMAGES = [
  "/images/sunflower-bundle.jpg",
  "/images/love-bundle.jpg",
  "/images/rose-pot.jpg",
  "/images/jumbo-rose-bouquet.jpg",
  "/images/jumbo-tulip-bouquet.jpg",
  "/images/jumbo-sunflower-bouquet.jpg",
  "/images/hair-gajra.jpg",
  "/images/pearl-lotus-hairpin.jpg",
  "/images/hair-clutcher-set.jpg",
  "/images/gift-box-basket.jpg",
  "/images/crochet-basket.jpg",
  "/images/crochet-character.jpg",
  "/images/cat-handkerchiefs.jpg",
  "/images/cat-flowers.jpg",
  "/images/cat-keychains.jpg",
  "/images/cat-sew-on-patches.jpg",
  "/images/cat-hoop-art.jpg",
  "/images/cat-fridge-magnets.jpg",
];

interface ProductFormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  stock: string;
  categorySlug: string;
  sectionTag: Product["sectionTag"];
  images: string[];
  variants: string;
  isBestSeller: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  description: "",
  price: "799",
  originalPrice: "1299",
  stock: "20",
  categorySlug: "bouquets",
  sectionTag: "best-sellers",
  images: [STUDIO_IMAGES[0]],
  variants: "Standard Wrap, Gift Box (+Rs. 149)",
  isBestSeller: true,
};

export default function AdminProductsPage() {
  const { categories, refreshStore, showToast } = useStore();

  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<
    "all" | "in-stock" | "low-stock" | "out-of-stock"
  >("all");
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingStockId, setTogglingStockId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/products", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        if (d.authenticated) loadProducts();
      })
      .catch(() => setAuthenticated(false));
  }, [loadProducts]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loggingIn) return;
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const raw = await res.text();
      let data: { error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        setLoginError(
          "Temporary server response error. Please try signing in again."
        );
        return;
      }
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials");
        return;
      }
      setAuthenticated(true);
      await loadProducts();
    } catch {
      setLoginError("Network error while signing in. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setPassword("");
    setAuthenticated(false);
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setImageUrlInput("");
    setModalMode("add");
  };

  const openEdit = (p: Product) => {
    const gallery = Array.from(
      new Set([p.image, ...(Array.isArray(p.images) ? p.images : [])].filter(Boolean))
    );
    setForm({
      id: p.id,
      name: p.name,
      description: p.description,
      price: String(p.price),
      originalPrice: String(p.originalPrice),
      stock: String(Math.max(0, p.stock)),
      categorySlug: p.categorySlug,
      sectionTag: p.sectionTag,
      images: gallery.length > 0 ? gallery : [STUDIO_IMAGES[0]],
      variants: p.variants.join(", "),
      isBestSeller: p.isBestSeller,
    });
    setImageUrlInput("");
    setModalMode("edit");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleanImages = Array.from(
      new Set(form.images.map((u) => u.trim()).filter(Boolean))
    );
    const finalImages = cleanImages.length > 0 ? cleanImages : [STUDIO_IMAGES[0]];
    const parsedStock = Math.max(0, Math.floor(Number(form.stock) || 0));
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      categorySlug: form.categorySlug,
      sectionTag: form.sectionTag,
      image: finalImages[0],
      images: finalImages,
      stock: parsedStock,
      variants: form.variants
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isBestSeller: form.isBestSeller,
    };

    try {
      if (modalMode === "edit" && form.id) {
        const res = await fetch(`/api/products/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const resData = await res.json();
        if (!res.ok) {
          showToast(resData.error || "Could not update product");
          return;
        }
        showToast("Product updated!");
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const resData = await res.json();
        if (!res.ok) {
          showToast(resData.error || "Could not add product");
          return;
        }
        showToast("Product added!");
      }
      setModalMode(null);
      await Promise.all([loadProducts(), refreshStore()]);
    } finally {
      setSaving(false);
    }
  };

  const addImageToForm = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(trimmed)
        ? prev.images
        : [...prev.images, trimmed],
    }));
  };

  const removeImageFromForm = (url: string) => {
    setForm((prev) => {
      const next = prev.images.filter((img) => img !== url);
      return { ...prev, images: next };
    });
  };

  const makeMainImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      images: [url, ...prev.images.filter((img) => img !== url)],
    }));
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || `Upload failed for ${file.name}`);
          continue;
        }
        if (data.url) uploadedUrls.push(String(data.url));
      }
      if (uploadedUrls.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: Array.from(new Set([...prev.images, ...uploadedUrls])),
        }));
        showToast(
          uploadedUrls.length > 1
            ? `${uploadedUrls.length} images uploaded!`
            : "Image uploaded!"
        );
      }
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const updateProductStock = async (prod: Product, nextStockRaw: number) => {
    const nextStock = Math.max(0, Math.floor(nextStockRaw));
    setTogglingStockId(prod.id);
    try {
      const res = await fetch(`/api/products/${prod.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: nextStock }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Could not update inventory");
        return;
      }
      showToast(
        nextStock === 0
          ? `"${prod.name}" is now Out of Stock`
          : `"${prod.name}" inventory updated to ${nextStock}`
      );
      await Promise.all([loadProducts(), refreshStore()]);
    } finally {
      setTogglingStockId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Product deleted");
      await Promise.all([loadProducts(), refreshStore()]);
    } else {
      const data = await res.json();
      showToast(data.error || "Delete failed");
    }
  };

  const inventoryStats = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of products) {
      if (p.stock <= 0) outOfStock++;
      else if (p.stock <= 5) lowStock++;
      else inStock++;
    }
    return {
      total: products.length,
      inStock,
      lowStock,
      outOfStock,
    };
  }, [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (stockFilter === "in-stock") {
      list = list.filter((p) => p.stock > 5);
    } else if (stockFilter === "low-stock") {
      list = list.filter((p) => p.stock > 0 && p.stock <= 5);
    } else if (stockFilter === "out-of-stock") {
      list = list.filter((p) => p.stock <= 0);
    }
    if (!query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q)
    );
  }, [products, query, stockFilter]);

  if (authenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-neutral-500">
        Loading Admin Panel...
      </div>
    );
  }

  /* SIMPLE ADMIN LOGIN */
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FDE8EF] via-[#FDF7F0] to-[#FAF2E9] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl border border-white shadow-[0_20px_50px_rgba(184,35,52,0.12)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#F9D8DF] via-[#FDE8EF] to-[#F9D8DF] px-7 py-6 text-center border-b border-white">
            <div className="w-16 h-16 rounded-full bg-white border-2 border-white shadow-md overflow-hidden mx-auto mb-3">
              <img
                src="/images/cotton-flare-logo.png"
                alt="Cotton Flare"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-lg font-bold text-[#222222]">
              Cotton Flare Product Admin
            </h1>
            <p className="text-xs text-[#6B4853] mt-0.5">
              Sign in to add, edit, or delete products
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-7 space-y-4">
            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#333] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full border border-neutral-300 bg-[#FDF7F0]/50 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B82334] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#333] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-neutral-300 bg-[#FDF7F0]/50 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B82334] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              {loggingIn ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* SIMPLE PRODUCT MANAGER */
  return (
    <div className="min-h-screen bg-[#FDF7F0] text-[#222222]">
      {/* Simple Top Bar */}
      <header className="bg-[#F9D8DF]/85 backdrop-blur-xl border-b border-white/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-white border border-white shadow-sm overflow-hidden shrink-0">
              <img
                src="/images/cotton-flare-logo.png"
                alt="Cotton Flare"
                className="w-full h-full object-cover"
              />
            </span>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#2D1820]">
                Cotton Flare Products
              </h1>
              <p className="text-[11px] text-[#6B4853]">
                {products.length} products in store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openAdd}
              className="bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] text-white text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-full shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="bg-white/75 hover:bg-white border border-white text-xs font-semibold px-3.5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="hidden sm:inline">Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="bg-white/75 hover:bg-white border border-white text-[#8C1D2B] text-xs font-semibold px-3.5 py-2.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {/* Inventory Overview Cards (Click to filter) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              key: "all" as const,
              label: "All Products",
              count: inventoryStats.total,
              tone: "bg-white border-[#EFE6DE] text-[#222]",
              activeTone: "ring-2 ring-[#B82334] border-[#B82334]",
            },
            {
              key: "in-stock" as const,
              label: "In Stock (>5)",
              count: inventoryStats.inStock,
              tone: "bg-emerald-50/70 border-emerald-200 text-emerald-800",
              activeTone: "ring-2 ring-emerald-500 border-emerald-500",
            },
            {
              key: "low-stock" as const,
              label: "Low Stock (1–5)",
              count: inventoryStats.lowStock,
              tone: "bg-amber-50/80 border-amber-200 text-amber-800",
              activeTone: "ring-2 ring-amber-500 border-amber-500",
            },
            {
              key: "out-of-stock" as const,
              label: "Out of Stock (0)",
              count: inventoryStats.outOfStock,
              tone: "bg-red-50/80 border-red-200 text-red-700",
              activeTone: "ring-2 ring-red-500 border-red-500",
            },
          ].map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={() => setStockFilter(card.key)}
              className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer shadow-xs ${card.tone} ${
                stockFilter === card.key ? card.activeTone : "hover:opacity-90"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                {card.label}
              </p>
              <p className="text-xl font-bold mt-1">{card.count}</p>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#EFE6DE] rounded-full text-xs focus:outline-none focus:border-[#B82334]"
            />
          </div>
          <span className="text-xs text-neutral-500">
            Showing {filtered.length} of {products.length} products
          </span>
        </div>

        {/* Clean Product Table */}
        <div className="bg-white border border-[#EFE6DE] rounded-2xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5EF] border-b border-[#EFE6DE] text-neutral-600 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Collection</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Inventory / Stock</th>
                <th className="px-5 py-3.5 text-right">Edit / Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-[#FDF7F0]/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-12 h-12 rounded-xl object-cover bg-[#F7F1E8] shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-sm text-[#222]">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 line-clamp-1 max-w-md">
                          {prod.description}
                        </p>
                        {prod.images && prod.images.length > 1 && (
                          <span className="inline-block mt-0.5 text-[10px] font-medium text-[#9F2B55] bg-[#FCEEF2] px-2 py-0.5 rounded-full">
                            {prod.images.length} images
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 capitalize font-medium text-neutral-700">
                    {prod.categorySlug.replace("-", " ")}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-sm text-[#C63B2B]">
                      {formatINR(prod.price)}
                    </span>
                    {prod.originalPrice > prod.price && (
                      <span className="block text-[11px] text-neutral-400 line-through">
                        {formatINR(prod.originalPrice)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col items-start gap-1.5">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          prod.stock <= 0
                            ? "bg-red-50 border-red-200 text-red-700"
                            : prod.stock <= 5
                            ? "bg-amber-50 border-amber-200 text-amber-800"
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                        }`}
                      >
                        {prod.stock <= 0
                          ? "Out of Stock (0)"
                          : prod.stock <= 5
                          ? `Low Stock (${prod.stock} left)`
                          : `In Stock (${prod.stock})`}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={togglingStockId === prod.id || prod.stock <= 0}
                          onClick={() => updateProductStock(prod, prod.stock - 1)}
                          title="Decrease stock by 1"
                          className="w-6 h-6 rounded border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40 font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          disabled={togglingStockId === prod.id}
                          onClick={() => updateProductStock(prod, prod.stock + 1)}
                          title="Increase stock by 1"
                          className="w-6 h-6 rounded border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40 font-bold cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          disabled={togglingStockId === prod.id}
                          onClick={() =>
                            updateProductStock(prod, prod.stock <= 0 ? 20 : 0)
                          }
                          className="text-[10px] font-semibold px-2 py-0.5 rounded border border-neutral-300 bg-[#FAF5EF] hover:bg-[#F9D8DF] text-[#222] cursor-pointer"
                        >
                          {prod.stock <= 0 ? "Restock (20)" : "Set 0"}
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(prod)}
                        className="inline-flex items-center gap-1 bg-[#FAF2E9] hover:bg-[#F9D8DF] text-[#222] hover:text-[#B82334] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod.id)}
                        className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="px-5 py-4 bg-[#F9D8DF] flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#222]">
                {modalMode === "edit" ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Pastel Tulip Mini Pot"
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    Sale Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: e.target.value })
                    }
                    className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Collection</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) =>
                      setForm({ ...form, categorySlug: e.target.value })
                    }
                    className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Home Section
                  </label>
                  <select
                    value={form.sectionTag}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sectionTag: e.target.value as Product["sectionTag"],
                      })
                    }
                    className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    <option value="best-sellers">Best Sellers</option>
                    <option value="jumbo-bouquets">Bouquets</option>
                    <option value="hair-accessories">Hair Accessories</option>
                    <option value="catalogue">Catalogue Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Style Options (comma-separated)
                </label>
                <input
                  value={form.variants}
                  onChange={(e) =>
                    setForm({ ...form, variants: e.target.value })
                  }
                  placeholder="Standard Wrap, Gift Box (+Rs. 149)"
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block font-semibold">
                    Product Images ({form.images.length} selected)
                  </label>
                  <label className="inline-flex items-center gap-1.5 bg-[#FAF2E9] hover:bg-[#F9D8DF] text-[#B82334] font-semibold px-3 py-1 rounded-full border border-[#F3C5CE] cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingImage ? "Uploading..." : "Upload Images"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Selected Gallery Images */}
                {form.images.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 p-2.5 rounded-xl bg-[#FDF7F0] border border-[#EFE6DE]">
                    {form.images.map((imgUrl, idx) => (
                      <div
                        key={imgUrl}
                        className="relative group rounded-lg overflow-hidden border border-white shadow-xs bg-white aspect-square"
                      >
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute bottom-1 left-1 bg-[#B82334] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            Main
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => makeMainImage(imgUrl)}
                            className="absolute bottom-1 left-1 bg-black/70 hover:bg-[#B82334] text-white text-[9px] font-semibold px-1.5 py-0.5 rounded cursor-pointer"
                          >
                            Set Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImageFromForm(imgUrl)}
                          aria-label="Remove image"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Preset Quick-Add Strip */}
                <div>
                  <span className="block text-[10px] text-neutral-500 mb-1">
                    Tap presets to add more images:
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {STUDIO_IMAGES.map((img) => {
                      const selected = form.images.includes(img);
                      return (
                        <button
                          key={img}
                          type="button"
                          onClick={() =>
                            selected
                              ? removeImageFromForm(img)
                              : addImageToForm(img)
                          }
                          className={`w-11 h-11 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                            selected ? "border-[#B82334]" : "border-transparent"
                          }`}
                        >
                          <img
                            src={img}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Add Image by URL */}
                <div className="flex gap-2">
                  <input
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Paste extra image URL (https://... or /images/...)"
                    className="flex-1 border border-neutral-300 rounded-xl px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addImageToForm(imageUrlInput);
                      setImageUrlInput("");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF2E9] hover:bg-[#F9D8DF] border border-[#F3C5CE] text-[#B82334] font-semibold cursor-pointer"
                  >
                    + Add URL
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) =>
                      setForm({ ...form, isBestSeller: e.target.checked })
                    }
                  />
                  <span>Feature in Best Sellers</span>
                </label>

                <label className="flex items-center gap-2 text-red-700 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(Number(form.stock) || 0) <= 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stock: e.target.checked ? "0" : "20",
                      })
                    }
                  />
                  <span>Mark as Out of Stock (Qty 0)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] text-white text-xs font-semibold uppercase tracking-wider py-3 rounded-xl cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : modalMode === "edit"
                  ? "Save Changes"
                  : "Add Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
