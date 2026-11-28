"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";
import type { OrderStatus } from "@/types/ecommerce";

type StatusFilter = "ALL" | OrderStatus;

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Menunggu bayar",
  BREWING: "Sedang diracik",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "Semua" },
  { value: "PENDING_PAYMENT", label: "Menunggu bayar" },
  { value: "BREWING", label: "Sedang diracik" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

export default function TransactionsPage() {
  const { orders, changeOrderStatus } = useCommerceStore();
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [query, setQuery] = useState("");

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    return orders.filter((order) => {
      const matchesStatus = filter === "ALL" || order.status === filter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        order.invoiceNumber.toLocaleLowerCase("id-ID").includes(normalizedQuery) ||
        order.customerName.toLocaleLowerCase("id-ID").includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [filter, orders, query]);

  return (
    <main className="min-h-screen bg-[#09090B] px-6 pb-20 pt-32 text-zinc-100">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
              Barista Queue
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tracking-tight sm:text-4xl">
              Manajemen transaksi
            </h1>
          </div>
          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">Cari invoice atau nama pelanggan</span>
            <Search
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Invoice atau nama pelanggan"
              className="w-full border-b border-white/15 bg-transparent py-3 pl-7 pr-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-[#C6A46A]"
            />
          </label>
        </header>

        <nav
          aria-label="Filter status transaksi"
          className="mt-6 flex flex-wrap gap-2"
        >
          {STATUS_FILTERS.map((status) => (
            <button
              key={status.value}
              type="button"
              aria-pressed={filter === status.value}
              onClick={() => setFilter(status.value)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                filter === status.value
                  ? "border-[#C6A46A] bg-[#C6A46A] text-[#09090B]"
                  : "border-white/10 text-zinc-300 hover:bg-white/5"
              }`}
            >
              {status.label}
            </button>
          ))}
        </nav>

        <div className="mt-8 flex items-center justify-between border-b border-white/10 pb-3 text-xs text-zinc-500">
          <span>Daftar pesanan</span>
          <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
            {filteredOrders.length.toString().padStart(2, "0")} transaksi
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="border-b border-white/10 py-16 text-center">
            <p className="font-[family-name:var(--font-syne)] text-xl font-semibold">
              Tidak ada transaksi ditemukan
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Coba ubah filter status atau kata pencarian.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredOrders.map((order) => (
              <article
                key={order.invoiceNumber}
                className="grid gap-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-sm font-bold">
                      {order.invoiceNumber}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                        order.status === "COMPLETED"
                          ? "bg-emerald-400/10 text-emerald-300"
                          : order.status === "CANCELLED"
                            ? "bg-rose-400/10 text-rose-300"
                            : order.status === "BREWING"
                              ? "bg-amber-400/10 text-amber-300"
                              : "bg-white/5 text-zinc-400"
                      }`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                    <time
                      dateTime={order.createdAt}
                      className="text-xs text-zinc-500"
                    >
                      {new Date(order.createdAt).toLocaleString("id-ID")}
                    </time>
                  </div>
                  <p className="mt-2 text-sm font-semibold">
                    {order.customerName}
                    <span className="font-normal text-zinc-400">
                      {" "}
                      · {order.orderType} · {order.paymentMethod}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {order.items
                      .map((item) => `${item.name} ×${item.quantity}`)
                      .join(" · ")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 md:justify-end">
                  <span className="tabular-nums-mono mr-2 font-[family-name:var(--font-jetbrains)] text-sm font-semibold">
                    Rp {order.total.toLocaleString("id-ID")}
                  </span>
                  {order.status === "PENDING_PAYMENT" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          changeOrderStatus(order.invoiceNumber, "BREWING")
                        }
                        className="rounded-full bg-[#C6A46A] px-4 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#D8BD8E]"
                      >
                        Mulai racik
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          changeOrderStatus(order.invoiceNumber, "CANCELLED")
                        }
                        className="rounded-full border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/5"
                      >
                        Batalkan
                      </button>
                    </>
                  )}
                  {order.status === "BREWING" && (
                    <button
                      type="button"
                      onClick={() =>
                        changeOrderStatus(order.invoiceNumber, "COMPLETED")
                      }
                      className="rounded-full bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-emerald-300"
                    >
                      Tandai selesai
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
