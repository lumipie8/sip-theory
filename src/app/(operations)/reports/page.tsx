"use client";

import { Download } from "lucide-react";
import { useCommerceStore } from "@/store/useCommerceStore";
import type { Order } from "@/types/ecommerce";

function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export default function ReportsPage() {
  const { orders, products, exportReportCSV } = useCommerceStore();

  const validOrders: Order[] = orders.filter(
    (order: Order) => order.status !== "CANCELLED",
  );
  const orderHistory: Order[] = [...orders].sort(
    (first: Order, second: Order) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
  );
  const totalRevenue = validOrders.reduce(
    (sum: number, order: Order) => sum + order.total,
    0,
  );
  const totalCups = validOrders.reduce(
    (sum: number, order: Order) =>
      sum +
      order.items.reduce(
        (itemSum: number, item) => itemSum + item.quantity,
        0,
      ),
    0,
  );
  const averageOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  const completedOrders = orders.filter(
    (order: Order) => order.status === "COMPLETED",
  ).length;

  const skuStats = products.map((product) => {
    const sold = validOrders.reduce(
      (sum: number, order: Order) =>
        sum +
        order.items.reduce(
          (itemSum: number, item) =>
            itemSum + (item.productId === product.id ? item.quantity : 0),
          0,
        ),
      0,
    );
    return { ...product, sold };
  });
  const maxSold = Math.max(1, ...skuStats.map((product) => product.sold));

  const handleExportCSV = () => {
    const csv = exportReportCSV();
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sip-theory-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const metrics = [
    { label: "Total omzet", value: formatCurrency(totalRevenue), detail: "Tidak termasuk pesanan batal" },
    { label: "Cup terjual", value: totalCups.toLocaleString("id-ID"), detail: "Dari pesanan aktif" },
    { label: "Rata-rata nilai transaksi", value: formatCurrency(averageOrderValue), detail: "Average order value" },
    { label: "Pesanan selesai", value: completedOrders.toLocaleString("id-ID"), detail: "Status completed" },
  ];

  return (
    <main className="min-h-screen bg-[#09090B] px-6 pb-20 pt-32 text-zinc-100">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
              Financial Ledger
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tracking-tight sm:text-4xl">
              Laporan penjualan
            </h1>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C6A46A] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#09090B] transition hover:bg-[#D8BD8E]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </header>

        <section
          aria-label="Ringkasan kinerja"
          className="grid grid-cols-1 border-b border-white/10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {metrics.map((metric, index) => (
            <article
              key={metric.label}
              className={`py-7 sm:px-5 ${
                index > 0 ? "border-t border-white/10 sm:border-l sm:border-t-0" : ""
              } ${index === 0 || index === 2 ? "sm:pl-0 lg:pl-0" : ""}`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                {metric.label}
              </p>
              <p className="tabular-nums-mono mt-3 font-[family-name:var(--font-jetbrains)] text-2xl font-semibold tracking-tight">
                {metric.value}
              </p>
              <p className="mt-2 text-xs text-zinc-500">{metric.detail}</p>
            </article>
          ))}
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Product mix
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-xl font-bold">
                Performa penjualan per SKU
              </h2>
            </div>
            <p className="text-xs text-zinc-500">Unit terjual · stok tersisa</p>
          </div>

          <div className="divide-y divide-white/10">
            {skuStats.map((product) => (
              <div
                key={product.id}
                className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold">{product.name}</p>
                    <p className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs text-zinc-400">
                      {product.sold} terjual <span className="px-1">·</span>{" "}
                      {product.stock} tersisa
                    </p>
                  </div>
                  <div
                    className="mt-3 h-1.5 w-full overflow-hidden bg-white/5"
                    role="progressbar"
                    aria-label={`Penjualan ${product.name}`}
                    aria-valuemin={0}
                    aria-valuemax={maxSold}
                    aria-valuenow={product.sold}
                  >
                    <div
                      className="h-full transition-[width] duration-500"
                      style={{
                        width: `${(product.sold / maxSold) * 100}%`,
                        backgroundColor: product.theme.liquidColor,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Transaction history
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-xl font-bold">
                Riwayat transaksi
              </h2>
            </div>
            <p className="tabular-nums-mono font-[family-name:var(--font-jetbrains)] text-xs text-zinc-400">
              {orderHistory.length.toString().padStart(2, "0")} records
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  <th scope="col" className="py-4 pr-4 font-semibold">
                    Invoice
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold">
                    Pelanggan
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold">
                    Metode
                  </th>
                  <th scope="col" className="px-4 py-4 text-right font-semibold">
                    Subtotal
                  </th>
                  <th scope="col" className="px-4 py-4 text-right font-semibold">
                    PPN 11%
                  </th>
                  <th scope="col" className="py-4 pl-4 text-right font-semibold">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {orderHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-zinc-500">
                      Belum ada transaksi yang tercatat.
                    </td>
                  </tr>
                ) : (
                  orderHistory.map((order: Order) => (
                    <tr key={order.invoiceNumber}>
                      <td className="tabular-nums-mono py-4 pr-4 font-[family-name:var(--font-jetbrains)] font-semibold">
                        {order.invoiceNumber}
                      </td>
                      <td className="px-4 py-4">
                        <span className="block font-medium">{order.customerName}</span>
                        <span className="mt-1 block text-[10px] text-zinc-500">
                          {order.orderType} · {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">{order.paymentMethod}</td>
                      <td className="tabular-nums-mono px-4 py-4 text-right font-[family-name:var(--font-jetbrains)]">
                        {formatCurrency(order.subtotal)}
                      </td>
                      <td className="tabular-nums-mono px-4 py-4 text-right font-[family-name:var(--font-jetbrains)]">
                        {formatCurrency(order.tax)}
                      </td>
                      <td className="tabular-nums-mono py-4 pl-4 text-right font-[family-name:var(--font-jetbrains)] font-semibold">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
