"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Copy } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";
import type { Order, OrderType, PaymentMethod } from "@/types/ecommerce";

const ORDER_TYPES: OrderType[] = ["Dine-In", "Takeaway", "Delivery"];
const PAYMENT_METHODS: PaymentMethod[] = [
  "QRIS",
  "Virtual Account",
  "Tunai Kasir",
];

function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

function createReceiptText(order: Order): string {
  return [
    "SIP THEORY — STRUK DIGITAL",
    `Invoice: ${order.invoiceNumber}`,
    `Tanggal: ${new Date(order.createdAt).toLocaleString("id-ID")}`,
    `Pelanggan: ${order.customerName}`,
    `Tipe pesanan: ${order.orderType}`,
    `Pembayaran: ${order.paymentMethod}`,
    "",
    ...order.items.map(
      (item) =>
        `${item.name} (${item.size}, ${item.ice}, ${item.sugar}) x${item.quantity} — ${formatCurrency(item.unitPrice * item.quantity)}`,
    ),
    "",
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    `PPN 11%: ${formatCurrency(order.tax)}`,
    `Total: ${formatCurrency(order.total)}`,
  ].join("\n");
}

export default function CheckoutPage() {
  const { cart, checkout, lastCompletedOrder } = useCommerceStore();
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("Takeaway");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [error, setError] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await checkout({
        customerName,
        orderType,
        paymentMethod,
      });
      if (!result.ok) {
        setError(result.message ?? "Checkout tidak berhasil.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyReceipt = async (order: Order) => {
    setCopyMessage(null);
    try {
      await navigator.clipboard.writeText(createReceiptText(order));
      setCopyMessage("Struk berhasil disalin.");
    } catch {
      setCopyMessage("Struk tidak dapat disalin. Periksa izin clipboard browser.");
    }
  };

  if (cart.length === 0 && lastCompletedOrder) {
    return (
      <main className="min-h-screen bg-[#09090B] px-6 pb-20 pt-32 text-zinc-100">
        <section className="mx-auto max-w-2xl">
          <div className="flex items-start gap-4 border-b border-white/10 pb-7">
            <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-emerald-400" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
                Digital Receipt
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tracking-tight">
                Pesanan diterima
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                Terima kasih, {lastCompletedOrder.customerName}. Simpan struk
                digital ini untuk catatan pesanan Anda.
              </p>
            </div>
          </div>

          <div className="mt-8 border-y border-white/10 bg-[#111115] px-6 py-7 sm:px-9">
            <div className="flex flex-wrap items-start justify-between gap-5 border-b border-dashed border-white/10 pb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  Invoice
                </p>
                <p className="tabular-nums-mono mt-1 font-[family-name:var(--font-jetbrains)] text-lg font-semibold">
                  {lastCompletedOrder.invoiceNumber}
                </p>
              </div>
              <div className="text-right text-xs text-zinc-400">
                <p>{new Date(lastCompletedOrder.createdAt).toLocaleString("id-ID")}</p>
                <p className="mt-1">
                  {lastCompletedOrder.orderType} ·{" "}
                  {lastCompletedOrder.paymentMethod}
                </p>
              </div>
            </div>

            <div className="space-y-4 py-6">
              {lastCompletedOrder.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold">
                      {item.name} <span className="text-zinc-400">× {item.quantity}</span>
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {item.size} · {item.ice} · Gula {item.sugar}
                    </p>
                  </div>
                  <p className="tabular-nums-mono shrink-0 font-[family-name:var(--font-jetbrains)] text-sm">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-dashed border-white/10 pt-5 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  {formatCurrency(lastCompletedOrder.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>PPN 11%</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  {formatCurrency(lastCompletedOrder.tax)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  {formatCurrency(lastCompletedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => void handleCopyReceipt(lastCompletedOrder)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-xs font-semibold transition hover:bg-white/5"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Salin struk
            </button>
            {copyMessage && (
              <p role="status" className="text-xs text-zinc-400">
                {copyMessage}
              </p>
            )}
            <div className="flex gap-3">
              <Link
                href="/transactions"
                className="rounded-full bg-[#C6A46A] px-5 py-3 text-xs font-semibold text-[#09090B] transition hover:bg-[#D8BD8E]"
              >
                Lihat transaksi
              </Link>
              <Link
                href="/"
                className="rounded-full border border-white/10 px-5 py-3 text-xs font-semibold transition hover:bg-white/5"
              >
                Pesan lagi
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090B] px-6 pb-20 pt-32 text-zinc-100">
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-white/10 pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
            Order Details
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-syne)] text-4xl font-bold tracking-tight">
            Checkout
          </h1>
        </header>

        {cart.length === 0 ? (
          <div className="mt-10 border-y border-white/10 py-12 text-center">
            <p className="text-sm text-zinc-400">
              Keranjang belanja masih kosong.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex rounded-full bg-[#C6A46A] px-5 py-3 text-xs font-semibold text-[#09090B]"
            >
              Kembali ke menu
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-12"
          >
            <div className="space-y-8 md:col-span-7">
              <div className="border-b border-white/10 pb-7">
                <label
                  htmlFor="customer-name"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400"
                >
                  Nama pelanggan
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.currentTarget.value)}
                  placeholder="Nama lengkap"
                  className="mt-3 w-full border-b border-white/15 bg-transparent py-3 text-lg text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-[#C6A46A]"
                />
              </div>

              <fieldset className="border-b border-white/10 pb-7">
                <legend className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  Tipe pesanan
                </legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ORDER_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={orderType === type}
                      onClick={() => setOrderType(type)}
                      className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                        orderType === type
                          ? "border-[#C6A46A] bg-[#C6A46A] text-[#09090B]"
                          : "border-white/10 text-zinc-300 hover:bg-white/5"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-b border-white/10 pb-7">
                <legend className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  Metode pembayaran
                </legend>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      aria-pressed={paymentMethod === method}
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-12 border px-4 py-3 text-left text-xs font-semibold transition ${
                        paymentMethod === method
                          ? "border-[#C6A46A] bg-[#C6A46A] text-[#09090B]"
                          : "border-white/10 text-zinc-300 hover:bg-white/5"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="text-sm text-rose-300">
                  {error}
                </p>
              )}
            </div>

            <aside className="h-fit border-y border-white/10 bg-[#111115] px-5 py-6 md:col-span-5 md:px-6">
              <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold">
                Ringkasan pesanan
              </h2>
              <div className="mt-5 space-y-4 border-b border-white/10 pb-5">
                {cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {item.name} <span className="text-zinc-400">× {item.quantity}</span>
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {item.size} · {item.ice} · Gula {item.sugar}
                      </p>
                    </div>
                    <span className="tabular-nums-mono shrink-0 font-[family-name:var(--font-jetbrains)] text-xs">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>PPN 11%</span>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                    {formatCurrency(tax)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 font-bold">
                  <span>Total</span>
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 w-full rounded-full bg-[#C6A46A] px-5 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#09090B] transition hover:bg-[#D8BD8E] disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? "Memproses..." : "Konfirmasi pesanan"}
              </button>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
