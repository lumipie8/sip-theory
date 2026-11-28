"use client";

import React, { useState } from "react";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";

type SortOrder = "featured" | "price-asc" | "price-desc" | "stock-desc";

function isSortOrder(value: string): value is SortOrder {
  return (
    value === "featured" ||
    value === "price-asc" ||
    value === "price-desc" ||
    value === "stock-desc"
  );
}

export default function EditorialCatalog() {
  const { products, setActiveProduct, addToCart } = useCommerceStore();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  const categories = [
    "All",
    ...Array.from(new Set(products.map((product) => product.category))),
  ];

  const filtered = products.filter((p) => {
    const matchCat =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchQuery =
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.ingredients.some((i) => i.toLowerCase().includes(query.toLowerCase()));
    return matchCat && matchQuery;
  });
  const sortedProducts = [...filtered].sort((a, b) => {
    switch (sortOrder) {
      case "price-asc":
        return a.basePrice - b.basePrice;
      case "price-desc":
        return b.basePrice - a.basePrice;
      case "stock-desc":
        return b.stock - a.stock;
      default:
        return (
          products.findIndex((product) => product.id === a.id) -
          products.findIndex((product) => product.id === b.id)
        );
    }
  });

  const handleExplore = (productId: string) => {
    setActiveProduct(productId);
    document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="catalog"
      className="bg-[#F6F5F1] px-6 py-24 text-[#141413] sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 border-b border-black/15 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-black/50">
              Curated Collection
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-syne)] text-4xl font-extrabold tracking-tight sm:text-5xl">
              THE MENU
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari rasa atau bahan..."
                className="w-full rounded-full border border-black/15 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-black sm:w-64"
              />
            </div>
            <label className="sr-only" htmlFor="catalog-sort">
              Urutkan menu
            </label>
            <select
              id="catalog-sort"
              value={sortOrder}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (isSortOrder(value)) setSortOrder(value);
              }}
              className="rounded-full border border-black/15 bg-transparent px-4 py-2 text-sm outline-none focus:border-black"
            >
              <option value="featured">Urutan pilihan</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="stock-desc">Stok terbanyak</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-[#141413] text-white"
                  : "border border-black/15 bg-transparent text-[#141413] hover:bg-black/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {sortedProducts.map((product, index) => (
            <article
              key={product.id}
              className={`group flex flex-col justify-between border-t border-black/15 pt-5 ${
                index % 3 === 1 ? "md:mt-20" : ""
              }`}
            >
              <div>
                <div
                  className="relative flex h-64 w-full flex-col justify-between overflow-hidden p-6 transition-transform duration-500 group-hover:scale-[0.99] sm:h-80"
                  style={{
                    background: `radial-gradient(circle at 75% 30%, ${product.theme.shaderC}, ${product.theme.shaderB} 55%, ${product.theme.shaderA})`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs font-bold px-2.5 py-1 rounded-full ${
                        product.theme.isLightSurface
                          ? "bg-black/10 text-[#141413]"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {product.indexNumber}
                    </span>
                    <span
                      className={`tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs font-medium ${
                        product.theme.isLightSurface
                          ? "text-[#141413]/80"
                          : "text-white/80"
                      }`}
                    >
                      Stok: {product.stock}
                    </span>
                  </div>

                  <div>
                    <p
                      className={`font-[family-name:var(--font-syne)] text-4xl font-extrabold uppercase tracking-tight opacity-90 ${
                        product.theme.isLightSurface
                          ? "text-[#141413]"
                          : "text-white"
                      }`}
                    >
                      {product.theme.watermarkText}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/50">
                      {product.category}
                    </span>
                    <h3 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-bold">
                      {product.name}
                    </h3>
                  </div>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-lg font-bold">
                    Rp {product.basePrice.toLocaleString("id-ID")}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-black/70">
                  {product.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={() => handleExplore(product.id)}
                  className="flex items-center gap-1.5 rounded-full border border-black/20 px-4 py-2.5 text-xs font-semibold transition hover:bg-black hover:text-white"
                >
                  <span>Explore Universe</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() =>
                    addToCart({
                      product,
                      size: "Regular",
                      ice: "Normal Ice",
                      sugar: "100%",
                      quantity: 1,
                    })
                  }
                  className="ml-auto flex items-center gap-1.5 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black/80 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Quick Add</span>
                </button>
              </div>
            </article>
          ))}
          {sortedProducts.length === 0 && (
            <p className="border-t border-black/15 py-10 text-sm text-black/55">
              Tidak ada menu yang cocok dengan pencarian ini.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
