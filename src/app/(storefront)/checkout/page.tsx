"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Copy } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";
import { Order } from "@/types/ecommerce";

export default function CheckoutPage() {
  const { cart, checkout, lastCompletedOrder } = useCommerceStore();
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<Order["orderType"]>("Takeaway");
  const [paymentMethod, setPaymentMethod] =
    useState<Order["paymentMethod"]>("QRIS");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await checkout({ customerName, orderType, paymentMethod });
    if (!res.ok && res.message) setError(res.message);
  };

  if (cart.length === 0 && lastCompletedOrder) {
    return (
      <main className="mx-auto max-w-xl px-6 pt-28 pb-20">
        <div className="rounded-3xl border border-black/15 bg-white p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold">
                Digital Receipt
              </p>
              <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413]">
                Pesanan Diterima
              </h1>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6F5F1] p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-black/50">
                Invoice Number
              </p>
              <p className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] font-bold">
                {lastCompletedOrder.invoiceNumber}
              </p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(lastCompletedOrder.invoiceNumber);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-medium"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? "Tersalin" : "Salin"}</span>
            </button>
          </div>

          <div className="space-y-2 border-y border-dashed border-black/20 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-black/60">Pelanggan</span>
              <span className="font-semibold">
                {lastCompletedOrder.customerName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/60">Tipe & Metode</span>
              <span className="font-semibold">
                {lastCompletedOrder.orderType} •{" "}
                {lastCompletedOrder.paymentMethod}
              </span>
            </div>
            <div className="pt-2 space-y-1.5">
              {lastCompletedOrder.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex justify-between text-xs"
                >
                  <span>
                    {item.name} ({item.size}) x{item.quantity}
                  </span>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                    Rp{" "}
                    {(item.unitPrice * item.quantity).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between text-base font-bold">
            <span>Total Dibayar</span>
            <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
              Rp {lastCompletedOrder.total.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex gap-3 pt-2">
            <Link
              href="/transactions"
              className="flex-1 rounded-full bg-[#141413] py-3 text-center text-xs font-bold uppercase tracking-wider text-white"
            >
              Pantau Status
            </Link>
            <Link
              href="/"
              className="flex-1 rounded-full border border-black/20 py-3 text-center text-xs font-bold uppercase tracking-wider"
            >
              Pesan Lagi
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 pt-28 pb-20">
      <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold">
        Checkout
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-black/15 bg-white p-8 text-center space-y-4">
          <p className="text-sm text-black/60">
            Keranjang belanja masih kosong.
          </p>
          <Link
            href="/"
            className="inline-block rounded-full bg-[#141413] px-6 py-2.5 text-xs font-bold text-white"
          >
            Kembali ke Menu
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12"
        >
          <div className="md:col-span-7 space-y-5 rounded-3xl border border-black/15 bg-white p-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/60">
                Nama Pemesan
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Fayza"
                className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/60">
                Tipe Layanan
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  ["Takeaway", "Dine-In", "Delivery"] as Order["orderType"][]
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={`rounded-xl py-2.5 text-xs font-semibold border transition ${
                      orderType === t
                        ? "border-[#141413] bg-[#141413] text-white"
                        : "border-black/15 hover:bg-black/5"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/60">
                Metode Pembayaran
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    "QRIS",
                    "Virtual Account",
                    "Tunai Kasir",
                  ] as Order["paymentMethod"][]
                ).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`rounded-xl py-2.5 text-xs font-semibold border transition ${
                      paymentMethod === m
                        ? "border-[#141413] bg-[#141413] text-white"
                        : "border-black/15 hover:bg-black/5"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}
          </div>

          <div className="md:col-span-5 rounded-3xl border border-black/15 bg-white p-6 space-y-4 h-fit">
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold">
              Ringkasan
            </h2>
            <div className="space-y-2 border-b border-black/10 pb-4 text-xs">
              {cart.map((i) => (
                <div key={i.cartItemId} className="flex justify-between">
                  <span>
                    {i.name} ({i.size}) x{i.quantity}
                  </span>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                    Rp {(i.unitPrice * i.quantity).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-black/60">
                <span>Subtotal</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  Rp {subtotal.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-black/60">
                <span>PPN 11%</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  Rp {tax.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  Rp {total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#141413] py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black/85"
            >
              Konfirmasi & Bayar
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
