# Laporan Deployment Kopi Laju ke Vercel

## Hasil akhir

- **Website production:** https://tubescc-gules.vercel.app
- **Health check API:** https://tubescc-gules.vercel.app/api/health
- **Repository GitHub:** https://github.com/kallllllvv/tubescc
- **Production branch:** `main`
- **Framework:** React 19 + TypeScript + Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`

## 1. Login Vercel dan hubungkan GitHub

1. Buka https://vercel.com/new dan masuk ke akun Vercel.
2. Pilih GitHub sebagai penyedia Git.
3. Berikan akses Vercel GitHub App ke repository `kallllllvv/tubescc`.
4. Pilih repository tersebut untuk diimpor.

Setelah proses otorisasi selesai, halaman **Project Settings → Git** menunjukkan
bahwa repository GitHub telah terhubung. Setiap commit yang didorong ke GitHub
selanjutnya dapat membuat deployment baru secara otomatis.

![Repository GitHub terhubung ke Vercel](deployment/01-github-terhubung.jpeg)

## 2. Import repository dan atur build

Repository diimpor dengan pengaturan berikut:

| Pengaturan | Nilai |
|---|---|
| Project Name | `tubescc` |
| Framework Preset | Vite |
| Root Directory | `./` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` (otomatis) |
| Production Branch | `main` |

Konfigurasi yang sama disimpan di `vercel.json`, sehingga pengaturan deployment
ikut tercatat di Git dan dapat direproduksi.

![Konfigurasi build Vite di Vercel](deployment/02-konfigurasi-build.jpeg)

## 3. Adaptasi aplikasi full-stack

Aplikasi bukan hanya halaman statis. Frontend memanggil REST API, sedangkan
backend lokal sebelumnya berupa server HTTP Node.js dengan SQLite.

Adaptasi yang dilakukan:

1. Menambahkan `api/index.js` sebagai Vercel Function.
2. Mengekspor `handleRequest` dari `server/index.js` agar router REST dapat
   dipakai oleh server lokal dan Vercel Function.
3. Menambahkan rewrite `/api/:path*` ke function API.
4. Menambahkan fallback semua route non-API ke `/index.html` agar deep-link
   React Router seperti `/menu` dan `/checkout` tetap berfungsi.
5. Menetapkan region function `sin1` agar dekat dengan pengguna Indonesia.

SQLite ditempatkan di `/tmp/kopilaju.sqlite` pada Vercel. Solusi ini cukup untuk
demo praktikum, tetapi data dapat kembali ke seed saat function mengalami cold
start atau berpindah instance. Aplikasi production sebaiknya memakai database
eksternal seperti Turso/libSQL, Neon, atau Supabase.

## 4. Deploy dan verifikasi production

Setelah menekan **Deploy**, Vercel menjalankan instalasi dependency dan build
Vite. Dashboard menampilkan status **Ready**, domain production, branch sumber,
dan commit yang sedang aktif.

![Deployment production berstatus Ready](deployment/03-deployment-ready.jpeg)

Website kemudian diperiksa melalui domain production:

![Website Kopi Laju yang sudah online](deployment/04-website-production.jpeg)

Endpoint backend juga diperiksa secara langsung. Respons `status: "ok"` dan
`service: "kopi-laju-api"` membuktikan bahwa request `/api/*` dilayani oleh
Vercel Function, bukan oleh fallback HTML.

![Health check REST API](deployment/05-api-health.jpeg)

Hasil verifikasi:

- `/` memuat halaman utama.
- `/menu` dapat dibuka langsung sebagai deep-link.
- `/api/health` mengembalikan HTTP 200 dan JSON.
- `/api/products` mengembalikan katalog produk.
- Build lokal `npm run build` berhasil.
- Lint `npm run lint` berhasil.
- Seluruh 18 pengujian backend berhasil.

## 5. Continuous deployment dari GitHub

Setelah deployment pertama, website dimodifikasi dengan badge
**“GitHub × Vercel aktif”** pada footer halaman utama. Perubahan dibuat di
`src/pages/HomePage.tsx`, lalu didorong ke branch `main`.

Riwayat commit memperlihatkan urutan konfigurasi, perbaikan routing API, dan
perubahan tampilan:

![Riwayat commit GitHub](deployment/06-riwayat-commit.jpeg)

Commit `42fcbbd` (`Show live deployment badge on homepage`) otomatis menjadi
production deployment baru tanpa deploy manual. Dashboard Vercel menampilkan
commit yang sama dengan status **Ready**, sedangkan badge baru sudah terlihat
pada website online.

![Perubahan tampilan setelah continuous deployment](deployment/07-badge-continuous-deployment.jpeg)

## 6. Error yang ditemukan dan penyelesaiannya

### A. Route API mengembalikan HTML

**Gejala:** `/api/health` awalnya menampilkan halaman React, bukan JSON.

**Penyebab:** fallback SPA `/(.*) → /index.html` menangkap request API.

**Solusi:** tambahkan rewrite API sebelum fallback SPA:

```json
{
  "source": "/api/:path*",
  "destination": "/api?path=:path*"
}
```

Function `api/index.js` mengembalikan path tersebut ke format `/api/...`
sebelum meneruskannya ke router backend. Perbaikan tercatat pada commit
`1d7bdfc` (`Fix Vercel API routing`).

### B. URL deployment meminta login Vercel

**Gejala:** URL deployment unik yang pertama dibuka diarahkan ke halaman login
Vercel.

**Penyebab:** deployment URL tersebut memiliki perlindungan Vercel.

**Solusi:** gunakan domain production publik yang ditetapkan pada project,
yaitu https://tubescc-gules.vercel.app.

### C. Alias `tubescc.vercel.app` sudah digunakan

**Gejala:** alamat tersebut membuka aplikasi lain, bukan Kopi Laju.

**Penyebab:** nama alias sudah dimiliki project Vercel lain.

**Solusi:** gunakan alias unik otomatis `tubescc-gules.vercel.app`.

### D. Perubahan footer pertama tidak terlihat

**Gejala:** commit berhasil dideploy, tetapi teks baru tidak muncul di halaman
utama.

**Penyebab:** perubahan pertama dilakukan pada `Footer.tsx`, sementara halaman
utama memakai footer internal di `HomePage.tsx`.

**Solusi:** pindahkan badge ke footer aktif di `HomePage.tsx`, jalankan lint dan
build ulang, lalu push commit `42fcbbd`.

## Kesimpulan

Kopi Laju berhasil dideploy sebagai aplikasi Vite full-stack di Vercel.
Frontend, deep-link React Router, dan REST API dapat diakses secara online.
Integrasi GitHub juga berhasil dibuktikan melalui deployment otomatis setelah
perubahan pada branch `main`.
