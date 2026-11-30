# Kopi Laju

Aplikasi web responsif untuk pemesanan customer, pembayaran QRIS prototype,
pelacakan order, loyalty, POS, inventori, laporan, dan administrasi Kopi Laju.

## Tech stack

- React 19 + TypeScript
- Vite + Tailwind CSS 4
- Node.js HTTP API
- SQLite melalui `node:sqlite`
- React Router, Motion, Lucide, dan QRCode React

Node.js **22 atau lebih baru** diperlukan karena backend menggunakan SQLite
bawaan Node.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Perintah tersebut menjalankan:

- frontend Vite di `http://localhost:5174`;
- REST API di `http://127.0.0.1:8787`;
- proxy Vite dari `/api` ke backend.

Untuk menjalankan keduanya secara terpisah:

```bash
npm run dev:api
npm run dev:web
```

Build dan preview production:

```bash
npm run build
npm start
npm run preview
```

Jalankan `npm start` dan `npm run preview` di dua terminal terpisah.

## Database

Data persisten disimpan di `server/data/kopilaju.sqlite`. Database dan seed awal
dibuat otomatis saat API pertama kali dijalankan. Untuk mengembalikan data demo:

```bash
npm run db:reset
```

Harga dan total order dihitung ulang oleh server. Pembuatan order juga mengurangi
stok dalam transaksi database yang sama.

## Halaman

| URL | Fungsi |
|---|---|
| `/` | Landing page Kopi Laju |
| `/menu` | Katalog API, detail produk, dan keranjang |
| `/checkout` | Pembuatan order dine-in/takeaway |
| `/payment/:code` | Simulasi dan konfirmasi pembayaran QRIS |
| `/order/:code` | Pelacakan status order secara berkala |
| `/profile` | Profil, loyalty, preferensi, dan riwayat order |
| `/pos` | Antrean dan progres order kasir |
| `/admin` | Dashboard dari agregasi transaksi |
| `/admin/orders` | Semua order |
| `/admin/products` | Produk dan katalog |
| `/admin/inventory` | Penyesuaian stok |
| `/admin/tables` | Meja dan QR dine-in |
| `/admin/reports` | Laporan dan ekspor CSV |
| `/admin/users` | Pengguna operasional |
| `/admin/settings` | Pengaturan kedai |

## Endpoint utama

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/api/health` | Status API |
| `GET/POST` | `/api/products` | Daftar dan tambah produk |
| `PATCH` | `/api/products/:id` | Ubah produk |
| `POST` | `/api/inventory/:id/adjust` | Penyesuaian stok |
| `GET/POST` | `/api/orders` | Daftar dan buat order |
| `GET` | `/api/orders/:code` | Detail dan status order |
| `POST` | `/api/orders/:code/pay` | Konfirmasi pembayaran prototype |
| `POST` | `/api/orders/:code/advance` | Lanjutkan progres POS |
| `GET/PATCH` | `/api/profile` | Profil customer demo |
| `GET` | `/api/dashboard` | Agregasi dashboard |
| `GET` | `/api/reports` | Agregasi laporan |
| `GET` | `/api/reports/export` | Ekspor CSV |
| `GET/POST` | `/api/tables` | Meja dan QR |
| `GET/POST` | `/api/staff` | Pengguna operasional |
| `GET/PATCH` | `/api/settings` | Pengaturan kedai |

## Pemeriksaan

```bash
npm test
npm run test:coverage
npm run lint
npm run build
```

QRIS masih berupa simulasi dan tidak menerima pembayaran nyata. Autentikasi dan
integrasi payment gateway production belum disertakan.

## Deployment Vercel

Repository ini sudah dilengkapi `vercel.json` dan adapter Vercel Function untuk
melayani frontend Vite serta endpoint `/api/*`.

- Production: https://tubescc-gules.vercel.app
- [Laporan deployment dan screenshot](docs/LAPORAN_DEPLOYMENT_VERCEL.md)
- [Laporan konfigurasi database Amazon RDS](docs/LAPORAN_DATABASE_RDS.md)
- [Skrip Microsoft SQL Server](database/sqlserver/)

Konfigurasi saat mengimpor repository ke Vercel:

| Pengaturan | Nilai |
|---|---|
| Framework Preset | Vite |
| Root Directory | `./` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Branch `main` menjadi production branch. Push berikutnya ke `main` akan memicu
continuous deployment secara otomatis.

Pada Vercel, SQLite ditempatkan di direktori sementara `/tmp` agar seluruh fitur
dapat didemonstrasikan. Data dapat kembali ke seed ketika function mengalami
cold start atau berpindah instance. Gunakan database eksternal seperti
Turso/libSQL, Neon, atau Supabase jika membutuhkan persistensi production.
