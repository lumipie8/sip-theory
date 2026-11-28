"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useCommerceStore();

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang belanja"
            className="liquid-glass-dark fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#141413]/95 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">
                  Order Bag
                </p>
                <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold">
                  Keranjang Belanja
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup keranjang"
                onClick={() => setCartOpen(false)}
                className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-white/50">
                  <p className="text-sm">Belum ada minuman di keranjangmu.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-sm">{item.name}</h3>
                        <p className="text-xs text-white/60">
                          {item.size} • {item.ice} • Sugar {item.sugar}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Hapus ${item.name} dari keranjang`}
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="text-white/40 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full bg-white/10 px-2 py-1">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${item.name}`}
                          onClick={() =>
                            updateCartQuantity(item.cartItemId, -1)
                          }
                          className="p-1 hover:text-white/70"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs font-bold px-1">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${item.name}`}
                          onClick={() => updateCartQuantity(item.cartItemId, 1)}
                          className="p-1 hover:text-white/70"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-sm font-semibold">
                        Rp{" "}
                        {(item.unitPrice * item.quantity).toLocaleString(
                          "id-ID",
                        )}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-white/10 p-6 space-y-4 bg-black/30">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-white/65">
                    <span>Subtotal</span>
                    <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                      Rp {subtotal.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>PPN (11%)</span>
                    <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                      Rp {tax.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold text-white border-t border-white/10">
                    <span>Total</span>
                    <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                      Rp {total.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="block w-full rounded-full bg-white py-3.5 text-center text-xs font-bold uppercase tracking-wider text-[#141413] transition hover:bg-white/90"
                >
                  Lanjut ke Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
