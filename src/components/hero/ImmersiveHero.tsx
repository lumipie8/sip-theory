"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Plus, Sparkles } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";
import type { DrinkSize, IceLevel, SugarLevel } from "@/types/ecommerce";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

export default function ImmersiveHero() {
  const { products, activeProductId, setActiveProduct, addToCart } =
    useCommerceStore();
  const activeIndex = Math.max(
    0,
    products.findIndex((p) => p.id === activeProductId),
  );
  const product = products[activeIndex] || products[0];

  const [size, setSize] = useState<DrinkSize>("Regular");
  const [ice, setIce] = useState<IceLevel>("Normal Ice");
  const [sugar, setSugar] = useState<SugarLevel>("100%");
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (products.length < 2) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        const next = products[(activeIndex + 1) % products.length];
        setActiveProduct(next.id);
      } else if (e.key === "ArrowLeft") {
        const prev =
          products[(activeIndex - 1 + products.length) % products.length];
        setActiveProduct(prev.id);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, products, setActiveProduct]);

  const isLight = product.theme.isLightSurface;
  const textPrimary = isLight ? "text-[#141413]" : "text-white";
  const textSecondary = isLight ? "text-[#141413]/75" : "text-white/75";
  const unitPrice =
    product.basePrice + (size === "Large" ? product.largeUpcharge : 0);

  const handleAdd = () => {
    const res = addToCart({ product, size, ice, sugar, quantity });
    if (!res.ok && res.message) {
      setFeedback(res.message);
      setTimeout(() => setFeedback(null), 2500);
    } else {
      setQuantity(1);
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden px-0 pb-8 pt-24 transition-colors duration-700"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${product.theme.shaderC}55 0%, transparent 42%), linear-gradient(135deg, ${product.theme.shaderA}, ${product.theme.shaderB})`,
      }}
    >
      <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.span
            key={product.id}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: isLight ? 0.12 : 0.14, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.06, y: -20 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className={`font-[family-name:var(--font-syne)] text-[22vw] font-extrabold uppercase tracking-tighter select-none whitespace-nowrap ${textPrimary}`}
          >
            {product.theme.watermarkText}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    isLight
                      ? "border-black/20 text-[#141413]"
                      : "border-white/25 text-white"
                  }`}
                >
                  {product.indexNumber} / 0{products.length}
                </span>
                <span
                  className={`text-xs uppercase tracking-[0.2em] font-semibold ${textSecondary}`}
                >
                  {product.category}
                </span>
              </div>

              <h1
                className={`font-[family-name:var(--font-syne)] text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[0.95] tracking-tight ${textPrimary}`}
              >
                {product.name}
              </h1>

              <p className={`text-sm font-medium ${textPrimary}`}>
                {product.tagline}
              </p>
              <p className={`text-sm leading-relaxed ${textSecondary}`}>
                {product.description}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className={`rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md ${
                      isLight
                        ? "bg-black/10 text-[#141413] border border-black/10"
                        : "bg-white/12 text-white border border-white/15"
                    }`}
                  >
                    {ing}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <span
                  className={`text-xs uppercase tracking-widest block ${textSecondary}`}
                >
                  Starting Price
                </span>
                <span
                  className={`tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-3xl font-bold ${textPrimary}`}
                >
                  Rp {unitPrice.toLocaleString("id-ID")}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative h-[330px] sm:h-[390px] lg:col-span-4 lg:h-[500px]">
          <HeroCanvas theme={product.theme} active={isVisible} />
          <span
            className={`absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-[0.22em] px-3 py-1 rounded-full backdrop-blur-sm ${
              isLight
                ? "bg-black/10 text-[#141413]/70"
                : "bg-white/10 text-white/70"
            }`}
          >
            Interactive 3D Render • Stok {product.stock} cup
          </span>
        </div>

        <div className="lg:col-span-4">
          <div
            className={`rounded-3xl p-6 transition-all duration-500 ${
              isLight
                ? "liquid-glass-dark text-white"
                : "liquid-glass text-white"
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">
                  Quick Craft
                </p>
                <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold">
                  Customize Cup
                </h2>
              </div>
              <Sparkles className="h-4 w-4 text-white/75" />
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div>
                <label className="mb-1.5 block uppercase tracking-wider text-white/70">
                  Size
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Regular", "Large"] as DrinkSize[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`rounded-xl py-2.5 px-3 font-semibold transition ${
                        size === s
                          ? "bg-white text-[#141413]"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {s}{" "}
                      {s === "Large" && `(+${product.largeUpcharge / 1000}k)`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block uppercase tracking-wider text-white/70">
                  Ice
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Normal Ice", "Less Ice", "No Ice"] as IceLevel[]).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setIce(lvl)}
                        className={`rounded-xl py-2 px-2 font-medium transition ${
                          ice === lvl
                            ? "bg-white text-[#141413]"
                            : "bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        {lvl.replace(" Ice", "")}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block uppercase tracking-wider text-white/70">
                  Sweetness
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["100%", "75%", "50%"] as SugarLevel[]).map((sg) => (
                    <button
                      key={sg}
                      type="button"
                      onClick={() => setSugar(sg)}
                      className={`tabular-nums-mono font-[family-name:var(--font-jetbrains)] rounded-xl py-2 font-medium transition ${
                        sugar === sg
                          ? "bg-white text-[#141413]"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {sg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <div className="flex items-center rounded-2xl bg-white/12 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-white/15 rounded-xl"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] w-8 text-center text-sm font-bold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    className="p-2 hover:bg-white/15 rounded-xl"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={handleAdd}
                  className="flex-1 rounded-2xl bg-white py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-[#141413] transition hover:bg-white/90 active:scale-[0.98] disabled:opacity-40"
                >
                  {product.stock === 0
                    ? "Sold Out"
                    : `Add • Rp ${(unitPrice * quantity).toLocaleString("id-ID")}`}
                </button>
              </div>

              {feedback && (
                <p className="text-center text-xs text-amber-300">{feedback}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-6 flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setActiveProduct(
                products[(activeIndex - 1 + products.length) % products.length]
                  .id,
              )
            }
            className={`rounded-full p-2.5 border transition ${
              isLight
                ? "border-black/20 text-[#141413]"
                : "border-white/25 text-white"
            }`}
            aria-label="Previous flavor"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setActiveProduct(products[(activeIndex + 1) % products.length].id)
            }
            className={`rounded-full p-2.5 border transition ${
              isLight
                ? "border-black/20 text-[#141413]"
                : "border-white/25 text-white"
            }`}
            aria-label="Next flavor"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {products.map((item) => {
            const active = item.id === product.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveProduct(item.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#141413] text-white shadow-lg scale-105"
                    : isLight
                      ? "bg-black/10 text-[#141413] hover:bg-black/20"
                      : "bg-white/15 text-white hover:bg-white/25 backdrop-blur-md"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.theme.liquidColor }}
                />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
