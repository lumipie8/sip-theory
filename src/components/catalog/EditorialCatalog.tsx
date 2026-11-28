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

function StudioDrinkVisual({
  color,
  accent,
  label,
}: {
  color: string;
  accent: string;
  label: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-72 items-center justify-center overflow-hidden bg-[#0D0D11] sm:h-80"
      style={{
        background: `radial-gradient(ellipse at 50% 62%, ${color}48 0%, transparent 42%), linear-gradient(145deg, #111115, #09090B 72%)`,
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[70px]"
        style={{ backgroundColor: color }}
      />
      <div className="absolute inset-x-8 top-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      <span className="absolute left-5 top-5 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.18em] text-zinc-500">
        SIP THEORY / {label}
      </span>
      <span className="absolute right-5 top-5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />

      <div className="relative h-[225px] w-[158px] drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)]">
        <div className="absolute inset-x-3 bottom-1 top-4 overflow-hidden rounded-b-[2.4rem] border-x border-b border-white/40 bg-white/[0.04] shadow-[inset_9px_0_16px_rgba(255,255,255,0.08),inset_-8px_0_14px_rgba(255,255,255,0.06)] [clip-path:polygon(3%_0,97%_0,82%_100%,18%_100%)]">
          <div
            className="absolute inset-x-0 bottom-0 h-[78%]"
            style={{
              background: `linear-gradient(180deg, ${accent} 0%, ${color} 15%, ${color} 58%, #171216 100%)`,
            }}
          />
          <div
            className="absolute inset-x-0 top-[22%] h-2.5 opacity-90"
            style={{
              background: `linear-gradient(90deg, transparent, ${accent}, #F4E7D1, ${accent}, transparent)`,
              boxShadow: `0 0 16px ${accent}88`,
            }}
          />
          <div className="absolute left-[22%] top-[29%] h-7 w-8 rotate-[-12deg] rounded-lg border border-white/45 bg-white/35 shadow-[inset_2px_2px_7px_rgba(255,255,255,0.55),0_3px_8px_rgba(0,0,0,0.18)] backdrop-blur-sm" />
          <div className="absolute right-[20%] top-[37%] h-8 w-9 rotate-[14deg] rounded-lg border border-white/40 bg-white/25 shadow-[inset_2px_2px_7px_rgba(255,255,255,0.5),0_3px_8px_rgba(0,0,0,0.2)] backdrop-blur-sm" />
          <div className="absolute left-[38%] top-[47%] h-6 w-7 rotate-[8deg] rounded-lg border border-white/35 bg-white/20 shadow-[inset_2px_2px_7px_rgba(255,255,255,0.45)] backdrop-blur-sm" />
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap border-y border-white/35 px-3 py-1 text-center">
            <p className="font-[family-name:var(--font-syne)] text-[9px] font-bold tracking-[0.2em] text-white/90">
              SIP THEORY
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-[6px] tracking-[0.12em] text-white/60">
              SMALL BATCH / 350 ML
            </p>
          </div>
          <div className="absolute bottom-3 left-[18%] h-20 w-3 rotate-3 rounded-full bg-gradient-to-r from-white/25 to-transparent blur-[2px]" />
        </div>

        <div className="absolute left-2 right-2 top-2 h-5 rounded-[50%] border border-white/55 bg-gradient-to-b from-white/20 to-white/[0.04] shadow-[0_0_15px_rgba(255,255,255,0.12)]" />
        <div
          className="absolute left-1/2 top-[-4px] h-[94px] w-2 -translate-x-1/2 -rotate-[9deg] rounded-full"
          style={{
            background: `linear-gradient(90deg, #323238, ${accent}, #202024)`,
            boxShadow: `0 0 12px ${accent}55`,
          }}
        />
        <div className="absolute bottom-0 left-[17%] right-[17%] h-2 rounded-[50%] border border-white/25 bg-white/10 blur-[1px]" />
      </div>

      <div className="absolute bottom-5 left-5 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-zinc-500">
        <span className="h-px w-5" style={{ backgroundColor: accent }} />
        Studio pour · chilled
      </div>
      <div className="absolute bottom-5 right-5 font-[family-name:var(--font-jetbrains)] text-[9px] tracking-wider text-zinc-500">
        {label} / 06
      </div>
    </div>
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
                <StudioDrinkVisual
                  color={product.theme.liquidColor}
                  accent={product.theme.accentColor}
                  label={product.indexNumber}
                />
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
