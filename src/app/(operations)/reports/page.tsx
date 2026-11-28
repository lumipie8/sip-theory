"use client";

import React from "react";
import { Download } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";

export default function ReportsPage() {
  const { orders, products, exportReportCSV } = useCommerceStore();

  const validOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const totalCups = validOrders.reduce(
    (sum, o) => sum + o.items.reduce((acc, i) => acc + i.quantity, 0),
    0,
  );
  const avgOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const skuStats = products.map((p) => {
    const sold = validOrders.reduce((sum, o) => {
      const qty = o.items
        .filter((i) => i.productId === p.id)
        .reduce((acc, i) => acc + i.quantity, 0);
      return sum + qty;
    }, 0);
    return { ...p, sold };
  });

  const maxSold = Math.max(1, ...skuStats.map((s) => s.sold));

  const handleDownloadCSV = () => {
    const csv = exportReportCSV();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `sip-theory-report-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="mx-auto max-w-6xl px-6 pt-28 pb-20 space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-black/15 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-black/50">
            Financial Ledger
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-3xl font-extrabold">
            Laporan Penjualan
          </h1>
        </div>

        <button
          onClick={handleDownloadCSV}
          disabled={orders.length === 0}
          className="flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black/85 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/15 bg-white p-6">
          <p className="text-xs uppercase tracking-wider text-black/50">
            Total Omzet (Inc. PPN)
          </p>
          <p className="mt-2 tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-2xl font-bold">
            Rp {totalRevenue.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-2xl border border-black/15 bg-white p-6">
          <p className="text-xs uppercase tracking-wider text-black/50">
            Total Cup Terjual
          </p>
          <p className="mt-2 tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-2xl font-bold">
            {totalCups} Cup
          </p>
        </div>
        <div className="rounded-2xl border border-black/15 bg-white p-6">
          <p className="text-xs uppercase tracking-wider text-black/50">
            Rata-rata Transaksi
          </p>
          <p className="mt-2 tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-2xl font-bold">
            Rp {avgOrderValue.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* SKU Performance Bar */}
      <div className="rounded-2xl border border-black/15 bg-white p-6 space-y-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold">
          Performa per SKU
        </h2>
        <div className="space-y-4">
          {skuStats.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>{item.name}</span>
                <span className="tabular-nums-mono font-[family-name:var(--font-jetbrains)]">
                  {item.sold} cup terjual • sisa stok {item.stock}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/8">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.sold / maxSold) * 100}%`,
                    backgroundColor: item.theme.liquidColor,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="overflow-x-auto rounded-2xl border border-black/15 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-black/10 bg-black/[0.03] uppercase tracking-wider text-black/60">
            <tr>
              <th className="px-5 py-3.5">Invoice</th>
              <th className="px-5 py-3.5">Pelanggan</th>
              <th className="px-5 py-3.5">Metode</th>
              <th className="px-5 py-3.5 text-right">Subtotal</th>
              <th className="px-5 py-3.5 text-right">PPN 11%</th>
              <th className="px-5 py-3.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-black/50">
                  Belum ada data transaksi tercatat.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.invoiceNumber}>
                  <td className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] px-5 py-3.5 font-semibold">
                    {o.invoiceNumber}
                  </td>
                  <td className="px-5 py-3.5">{o.customerName}</td>
                  <td className="px-5 py-3.5">{o.paymentMethod}</td>
                  <td className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] px-5 py-3.5 text-right">
                    Rp {o.subtotal.toLocaleString("id-ID")}
                  </td>
                  <td className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] px-5 py-3.5 text-right">
                    Rp {o.tax.toLocaleString("id-ID")}
                  </td>
                  <td className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] px-5 py-3.5 text-right font-bold">
                    Rp {o.total.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
