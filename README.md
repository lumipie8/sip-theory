# SIP THEORY — Immersive Artisan Beverage E-Commerce

**SIP THEORY** adalah aplikasi web e-commerce minuman artisan interaktif yang menggabungkan pengalaman visual _immersive product storytelling_ dengan alur transaksi bisnis lengkap (Katalog Produk, Keranjang Belanja, Checkout, Manajemen Transaksi, dan Laporan Penjualan).

Proyek ini dibangun dengan pendekatan **Obsidian Dark Luxury**, memadukan aset studio produk beresolusi tinggi dengan animasi organik yang ringan tanpa mengorbankan performa perangkat.

---

## Fitur Utama

### 1. Immersive Hero Showcase

- **Dynamic Color-Theming:** Latar belakang, _ambient radial glow_, teks _watermark_ raksasa, dan warna aksen otomatis berubah mengikuti varian rasa yang dipilih.
- **Floating Studio Renders + Interactive 3D Tilt:** Menggunakan 6 aset foto studio transparan (`.png`) dengan efek melayang kontinu (_levitation_), kemiringan perspektif mengikuti kursor (`rotateX`/`rotateY`), _swipe/drag_ horizontal, dan partikel _ambient sparkles_ ringan berbasis Framer Motion.
- **Quick-Order Liquid Glass Card:** Kustomisasi ukuran (`Regular` / `Large`), level es (`Normal` / `Less` / `No Ice`), tingkat kemanisan (`100%` / `75%` / `50%`), dan kuantitas langsung dari halaman utama.

### 2. Katalog Produk Editorial (`THE MENU`)

- Menampilkan 6 varian minuman (_Caramel Velvet Frappé_, _Matcha Ritual_, _Strawberry Crush_, _Midnight Mocha_, _Tropical Escape_, dan _Citrus Noir_).
- Fitur pencarian, filter kategori, pengurutan harga/stok, tombol **Quick Add**, dan tombol **Explore Universe** yang menyinkronkan varian terpilih kembali ke _Hero Section_.

### 3. Keranjang Belanja & Checkout

- **Slide-over Cart Drawer:** Mengatur kuantitas item (`+`/`-`), validasi sisa stok secara _real-time_, serta kalkulasi otomatis Subtotal, **PPN 11%**, dan Grand Total.
- **Checkout & Struk Digital:** Form input nama pelanggan, tipe layanan (`Dine-In`, `Takeaway`, `Delivery`), dan metode pembayaran (`QRIS`, `Virtual Account`, `Tunai Kasir`). Setelah transaksi berhasil, sistem memotong stok secara atomik, menerbitkan nomor invoice unik (`TRX-YYYYMMDD-XXXX`), dan menampilkan **Struk Digital** yang dapat disalin.

### 4. Manajemen Transaksi (Operasional Barista)

- Filter daftar pesanan berdasarkan status (`PENDING_PAYMENT`, `BREWING`, `COMPLETED`, `CANCELLED`).
- Pencarian berdasarkan nomor invoice atau nama pelanggan.
- Pembaruan status pesanan secara instan.

### 5. Laporan Penjualan & Ekspor CSV

- 4 Kartu KPI utama: **Total Omzet**, **Total Cup Terjual**, **Rata-rata Order (AOV)**, dan **Pesanan Selesai**.
- Visualisasi performa penjualan per varian minuman (SKU).
- Tabel buku besar transaksi (_Sales Ledger_) dengan angka sejajar (`tabular-nums`).
- Fitur **Export CSV** untuk mengunduh laporan pembukuan dalam format `.csv`.

---

## Teknologi & Arsitektur

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS + Custom CSS Utilities (_Liquid Glass_)
- **Animation:** Framer Motion (_Spring Physics_, _3D Tilt_, _Shared Transitions_)
- **State Management:** Zustand + `localStorage` (melalui abstraksi `commerceRepository.ts`)
- **Icons:** Lucide React

### Kesiapan Pengembangan Tahap Lanjut

Seluruh logika akses data dipisahkan ke dalam `src/services/commerceRepository.ts`. Untuk migrasi ke _production backend_ (PostgreSQL/Prisma atau integrasi Midtrans/Xendit), pengembang cukup mengganti implementasi metode `commerceRepository` dengan pemanggilan `fetch('/api/...')` tanpa mengubah komponen UI.

---

## Cara Menjalankan Proyek di Lokal

Pastikan **Node.js** (versi 18+) sudah terpasang di perangkat Anda.

```bash
# 1. Masuk ke folder proyek
cd sip-theory

# 2. Install dependensi (akan membuat folder node_modules)
npm install

# 3. Jalankan development server
npm run dev
```

Buka browser dan akses **`http://localhost:3000`**.

> **Catatan Pengumpulan:** Folder `node_modules` dan `.next` sengaja tidak disertakan agar ukuran arsip proyek tetap ringan (\~4–6 MB). Jalankan `npm install` terlebih dahulu sebelum `npm run dev`.
