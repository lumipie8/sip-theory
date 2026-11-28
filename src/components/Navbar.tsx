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

  const navLinks = [
    { href: "/", label: "Menu" },
    { href: "/transactions", label: "Transaksi" },
    { href: "/reports", label: "Laporan" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-zinc-950/75 text-zinc-100 shadow-lg backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 font-[family-name:var(--font-syne)] text-xs font-extrabold tracking-tight sm:text-base"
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
                className={`whitespace-nowrap transition-colors ${
                  active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative">
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="navbar-active-link"
                      className="absolute -bottom-2 left-0 h-px w-full bg-[#C6A46A]"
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
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-2 text-[10px] font-semibold tracking-wide text-zinc-100 transition hover:bg-white/10 active:scale-95 sm:gap-2.5 sm:px-4 sm:text-xs"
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
              className="tabular-nums-mono rounded-full bg-[#C6A46A] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[#09090B]"
            >
              {totalItems}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}
