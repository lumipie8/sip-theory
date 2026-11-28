"use client";

import React, { useState } from "react";
import { useCommerceStore } from "@/store/useCommerceStore";
import { OrderStatus } from "@/types/ecommerce";

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Menunggu Bayar",
  BREWING: "Sedang Diracik",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export default function TransactionsPage() {
  const { orders, changeOrderStatus } = useCommerceStore();
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");

  const filtered = orders.filter((o) =>
    filter === "ALL" ? true : o.status === filter,
  );

  return (
    <main className="mx-auto max-w-6xl px-6 pt-28 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-black/15 pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-black/50">
            Barista Queue
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-3xl font-extrabold">
            Manajemen Transaksi
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              "ALL",
              "PENDING_PAYMENT",
              "BREWING",
              "COMPLETED",
              "CANCELLED",
            ] as const
          ).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === st
                  ? "bg-[#141413] text-white"
                  : "border border-black/15 hover:bg-black/5"
              }`}
            >
              {st === "ALL" ? "Semua" : STATUS_LABELS[st]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-black/15 bg-white p-10 text-center text-sm text-black/50">
            Belum ada transaksi pada filter ini.
          </div>
        ) : (
          filtered.map((order) => (
            <div
              key={order.invoiceNumber}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-black/15 bg-white p-6 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-sm font-bold">
                    {order.invoiceNumber}
                  </span>
                  <span className="rounded-full bg-black/8 px-2.5 py-0.5 text-[11px] font-semibold">
                    {STATUS_LABELS[order.status]}
                  </span>
                  <span className="text-xs text-black/50">
                    {new Date(order.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>
                <p className="text-sm font-medium">
                  {order.customerName} • {order.orderType} (
                  {order.paymentMethod})
                </p>
                <p className="text-xs text-black/60">
                  {order.items
                    .map((i) => `${i.name} (${i.size}) x${i.quantity}`)
                    .join(", ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-base font-bold mr-2">
                  Rp {order.total.toLocaleString("id-ID")}
                </span>

                {order.status === "PENDING_PAYMENT" && (
                  <button
                    onClick={() =>
                      changeOrderStatus(order.invoiceNumber, "BREWING")
                    }
                    className="rounded-full bg-[#141413] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Konfirmasi & Racik
                  </button>
                )}
                {order.status === "BREWING" && (
                  <button
                    onClick={() =>
                      changeOrderStatus(order.invoiceNumber, "COMPLETED")
                    }
                    className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Tandai Selesai
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
