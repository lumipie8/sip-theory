"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";

export default function Navbar() {
  const pathname = usePathname();
  const cart = useCommerceStore((s) => s.cart);
  const setCartOpen = useCommerceStore((s) => s.setCartOpen);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isStorefront = pathname === "/";

  const navLinks = [
    { href: "/", label: "Storefront" },
    { href: "/transactions", label: "Transaksi" },
    { href: "/reports", label: "Laporan" },
  ];

  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4">
      <div
        className={`mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border px-4 shadow-lg backdrop-blur-xl transition-colors duration-300 sm:px-6 ${
          isStorefront
            ? "border-white/20 bg-black/25 text-white"
            : "border-black/10 bg-[#F6F5F1]/90 text-[#141413]"
        }`}
      >
        <Link
          href="/"
          className="shrink-0 font-[family-name:var(--font-syne)] text-sm font-extrabold tracking-tight sm:text-base"
        >
          SIP THEORY<span className="text-xs align-top opacity-60">®</span>
        </Link>

        <nav className="flex items-center gap-2 text-[9px] font-medium sm:gap-7 sm:text-xs">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-opacity ${
                  active
                    ? "opacity-100"
                    : "opacity-65 hover:opacity-100"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative">
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="navbar-active-link"
                      className={`absolute -bottom-2 left-0 h-px w-full ${
                        isStorefront ? "bg-white" : "bg-[#141413]"
                      }`}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setCartOpen(true)}
          type="button"
          aria-label={`Buka keranjang, ${totalItems} item`}
          className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-wide transition-transform active:scale-95 sm:gap-2.5 sm:px-4 ${
            isStorefront
              ? "bg-white text-[#141413] hover:bg-white/90"
              : "bg-[#141413] text-white hover:bg-black/85"
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">CART</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={totalItems}
              initial={{ scale: 0.55, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.55, opacity: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              className="tabular-nums-mono rounded-full bg-black/10 px-2 py-0.5 font-[family-name:var(--font-jetbrains)]"
            >
              {totalItems}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}
