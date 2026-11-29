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

  const filtered = products.filter((product) => {
    const normalizedQuery = query.toLocaleLowerCase("id-ID");
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    const matchesQuery =
      product.name.toLocaleLowerCase("id-ID").includes(normalizedQuery) ||
      product.ingredients.some((ingredient) =>
        ingredient.toLocaleLowerCase("id-ID").includes(normalizedQuery),
      );
    return matchesCategory && matchesQuery;
  });
  const sortedProducts = [...filtered].sort((first, second) => {
    switch (sortOrder) {
      case "price-asc":
        return first.basePrice - second.basePrice;
      case "price-desc":
        return second.basePrice - first.basePrice;
      case "stock-desc":
        return second.stock - first.stock;
      default:
        return (
          products.findIndex((product) => product.id === first.id) -
          products.findIndex((product) => product.id === second.id)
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
      className="bg-[#09090B] px-6 py-24 text-zinc-100 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
              Curated Collection
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-syne)] text-4xl font-extrabold tracking-tight sm:text-5xl">
              THE MENU
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative">
              <span className="sr-only">Cari rasa atau bahan</span>
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Cari rasa atau bahan..."
                className="w-full rounded-full border border-white/10 bg-[#111115] py-2 pl-10 pr-4 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-[#C6A46A] sm:w-64"
              />
            </label>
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
              className="rounded-full border border-white/10 bg-[#111115] px-4 py-2 text-sm text-zinc-200 outline-none focus:border-[#C6A46A]"
            >
              <option value="featured">Urutan pilihan</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="stock-desc">Stok terbanyak</option>
            </select>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? "border-[#C6A46A] bg-[#C6A46A] text-[#09090B]"
                  : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2">
          {sortedProducts.map((product, index) => (
            <article
              key={product.id}
              className={`group flex flex-col justify-between border-t border-white/10 pt-5 ${
                index % 3 === 1 ? "md:mt-20" : ""
              }`}
            >
              <div>
                <div className="relative flex h-72 items-center justify-center sm:h-80">
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-[58%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[70px]"
                    style={{ backgroundColor: product.theme.accentColor }}
                  />
                  <img
                    src={product.image}
                    alt={product.name}
                    className="relative z-10 h-full max-h-80 w-auto max-w-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1"
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                      {product.category}
                    </span>
                    <h3 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-bold text-zinc-100">
                      {product.name}
                    </h3>
                  </div>
                  <span className="tabular-nums-mono shrink-0 font-[family-name:var(--font-jetbrains)] text-base font-semibold text-zinc-200">
                    Rp {product.basePrice.toLocaleString("id-ID")}
                  </span>
                </div>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
                  {product.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.ingredients.map((ingredient) => (
                    <span
                      key={ingredient}
                      className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-zinc-400"
                    >
                      {ingredient}
                    </span>
                  ))}
                  <span className="tabular-nums-mono ml-auto self-center font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-500">
                    {product.stock} in stock
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => handleExplore(product.id)}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-[#C6A46A] hover:text-[#D8BD8E]"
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
                  className="ml-auto flex items-center gap-1.5 rounded-full bg-[#C6A46A] px-5 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#D8BD8E] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Quick Add</span>
                </button>
              </div>
            </article>
          ))}
          {sortedProducts.length === 0 && (
            <p className="border-t border-white/10 py-10 text-sm text-zinc-400">
              Tidak ada menu yang cocok dengan pencarian ini.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
