"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

function CatalogueContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialFilter = searchParams.get("filter") || "";

  const { categories, products } = useStore();
  const [selectedCategory, setSelectedCategory] = useState(
    initialFilter === "best-sellers" ? "best-sellers" : initialCategory
  );
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    const cat = searchParams.get("category") || "all";
    const filter = searchParams.get("filter") || "";
    setSelectedCategory(filter === "best-sellers" ? "best-sellers" : cat);
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    setQuery("");
    if (slug === "all") {
      router.replace("/catalogue", { scroll: false });
    } else if (slug === "best-sellers") {
      router.replace("/catalogue?filter=best-sellers", { scroll: false });
    } else {
      router.replace(`/catalogue?category=${encodeURIComponent(slug)}`, {
        scroll: false,
      });
    }
  };

  const filtered = useMemo(() => {
    let list = [...products];

    if (selectedCategory === "best-sellers") {
      list = list.filter(
        (p) => p.isBestSeller || p.sectionTag === "best-sellers"
      );
    } else if (selectedCategory !== "all") {
      list = list.filter(
        (p) =>
          p.categorySlug === selectedCategory ||
          p.sectionTag === selectedCategory
      );
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q)
      );
    }

    return list;
  }, [products, selectedCategory, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#222222]">
          Handcrafted Crochet Catalogue
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-1">
          Every bloom is crocheted by hand—explore bouquets, pots, hair
          accessories, and gift hampers.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 pb-6 mb-6 border-b border-[#EBDCE0]">
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            selectedCategory === "all"
              ? "bg-[#B82334] text-white border-[#B82334]"
              : "bg-white/75 border-neutral-300 text-neutral-700 hover:border-neutral-500"
          }`}
        >
          All Items
        </button>
        <button
          type="button"
          onClick={() => handleSelectCategory("best-sellers")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            selectedCategory === "best-sellers"
              ? "bg-[#B82334] text-white border-[#B82334]"
              : "bg-white/75 border-neutral-300 text-neutral-700 hover:border-neutral-500"
          }`}
        >
          Best Sellers
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.slug)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              selectedCategory === cat.slug
                ? "bg-[#B82334] text-white border-[#B82334]"
                : "bg-white/75 border-neutral-300 text-neutral-700 hover:border-neutral-500"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-sm text-neutral-600">
            No products matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
              router.push("/catalogue");
            }}
            className="mt-3 bg-[#B82334] text-white text-xs font-semibold uppercase px-5 py-2 rounded-full cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-16 text-center text-sm text-neutral-500">
          Loading catalogue...
        </div>
      }
    >
      <CatalogueContent />
    </Suspense>
  );
}
