<div align="center">

<img src="public/logo.png" alt="Logo WastraNusa" width="140" />

# WastraNusa

**Ensiklopedia digital dan marketplace busana tradisional Indonesia.**
Pelajari ceritanya, lalu miliki langsung dari pengrajin lokal.

[![CI](https://github.com/Fzzrr/WastraNusa/actions/workflows/ci.yml/badge.svg)](https://github.com/Fzzrr/WastraNusa/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Fzzrr/WastraNusa?color=8B1E3F)](https://github.com/Fzzrr/WastraNusa/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

[Fitur](#-fitur) · [Teknologi](#-teknologi) · [Mulai Cepat](#-mulai-cepat) · [Konfigurasi](#-konfigurasi) · [Deploy](#-deploy) · [Kontribusi](#-kontribusi)

</div>

---

## Tentang

WastraNusa menggabungkan dua hal dalam satu platform: **ensiklopedia** yang mendokumentasikan kain dan busana tradisional dari berbagai daerah di Indonesia, dan **toko online** yang menjual produk autentik dari pengrajin lokal. Pengunjung bisa belajar tentang asal-usul dan makna sebuah wastra, lalu membelinya di tempat yang sama.

Proyek ini mendukung pelestarian budaya dan pembangunan berkelanjutan (SDG 11.4: melindungi warisan budaya dunia).

## ✨ Fitur

<table>
  <tr>
    <td width="33%" valign="top">

### 📚 Ensiklopedia
- Artikel busana tradisional per daerah
- Pencarian artikel dan fitur menyukai artikel
- Chatbot berbasis Google Gemini
- Gambar dari Wikimedia Commons

  </td>
    <td width="33%" valign="top">

### 🛍️ Marketplace
- Katalog produk dengan varian dan filter
- Keranjang dan checkout
- Pembayaran lewat Midtrans
- Alamat pengiriman tersimpan dan ongkos kirim
- Live chat pembeli dengan penjual

  </td>
    <td width="33%" valign="top">

### 🧵 Penjual & Admin
- Pengajuan menjadi penjual
- Profil toko, inventori, dan pesanan
- Dashboard statistik penjual dan admin
- Kelola artikel dan verifikasi penjual

  </td>
  </tr>
</table>

Setiap pengguna masuk dengan salah satu dari tiga peran: **pembeli**, **penjual**, atau **admin**. Autentikasi memakai email dan password atau akun Google, lengkap dengan verifikasi email dan reset password.

## 🧰 Teknologi

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS 4, shadcn/ui, Radix UI |
| Data fetching | TanStack Query, React Hook Form, Zod |
| Database | PostgreSQL dengan Prisma 7 (`@prisma/adapter-pg`) |
| Autentikasi | Better Auth (email dan password, Google OAuth) |
| Pembayaran | Midtrans (sandbox) |
| Email | Nodemailer (SMTP) |
| AI | Google Gemini |
| Kualitas kode | ESLint, Prettier, Husky, Vitest |
| Paket | pnpm |

## 🚀 Mulai Cepat

### Prasyarat

- [Node.js](https://nodejs.org/) 22 atau lebih baru
- [pnpm](https://pnpm.io/) 10 atau lebih baru
- [Docker](https://www.docker.com/products/docker-desktop/) untuk database lokal (atau PostgreSQL sendiri)

### Langkah

```bash
# 1. Ambil kode dan pasang dependensi
git clone https://github.com/Fzzrr/WastraNusa.git
cd WastraNusa
pnpm install

# 2. Siapkan konfigurasi, lalu isi nilainya (lihat bagian Konfigurasi)
cp .env.example .env

# 3. Jalankan database PostgreSQL
docker compose -f docker/dev/docker-compose.yml up -d database

# 4. Buat Prisma Client dan terapkan skema database
pnpm prisma generate
pnpm prisma migrate deploy

# 5. Jalankan aplikasi
pnpm dev
```

Buka <http://localhost:3000>.

> Container database belum memakai volume, jadi data hilang jika container dihapus (`docker compose down`).

### Data contoh (opsional)

Untuk mengisi database kosong dengan 1 toko, 24 produk, dan 24 artikel, jalankan sekali:

```bash
docker compose -f docker/dev/docker-compose.yml exec -T database \
  psql -U postgres -d wastranusa-db --single-transaction < prisma/dev-seeds/sample-data.sql
```

Akun yang ikut dibuat (hanya untuk lokal):

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@test.com` | `Admin@12345` |
| Pembeli | `user@test.com` | `User@12345` |
| Penjual | `seller@test.com` | `seller@12345` |

### Dengan Docker penuh

Database, migrasi, dan aplikasi sekaligus:

```bash
docker compose -f docker/dev/docker-compose.yml up --build
```

Pada mode ini ganti `localhost` dengan `database` di `DATABASE_URL` dan `DIRECT_URL`.

## ⚙️ Konfigurasi

Semua konfigurasi ada di file `.env` (contoh lengkap di [.env.example](.env.example)).

| Variabel | Fungsi | Wajib |
|---|---|---|
| `DATABASE_URL` | Koneksi database untuk aplikasi. Di Neon gunakan URL *pooled* | ✅ |
| `DIRECT_URL` | Koneksi database untuk migrasi Prisma. Di Neon gunakan URL *unpooled* | ✅ |
| `BETTER_AUTH_SECRET` | Kunci penanda sesi, berupa string acak | ✅ |
| `BETTER_AUTH_URL` | Alamat situs, tanpa path dan tanpa `/` di akhir | ✅ |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Login dengan Google | ✅ |
| `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SERVER_KEY` | Pembayaran (key sandbox) | ✅ |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Email verifikasi dan reset password | ✅ |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Chatbot ensiklopedia | ✅ |
| `EMAIL_FROM` | Alamat pengirim email | |
| `ORDER_PAYMENT_TIMEOUT_MINUTES` | Batas waktu pembayaran pesanan (bawaan 30 menit) | |
| `LOG_LEVEL` | Tingkat log (bawaan `info`) | |

**Login Google.** Daftarkan alamat situs di Google Cloud Console → OAuth client:

- Authorized JavaScript origins: `http://localhost:3000`
- Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

Untuk server lain, ganti dengan alamat situs tersebut.

**Pembayaran.** Atur *Payment Notification URL* di dashboard Midtrans ke `https://<alamat-situs>/api/webhooks/midtrans`.

## 🗄️ Database

Skema ada di [prisma/schema.prisma](prisma/schema.prisma) dan riwayat migrasi di [prisma/migrations](prisma/migrations).

```bash
pnpm prisma generate        # buat Prisma Client (jalankan setelah pull atau ganti skema)
pnpm prisma migrate dev     # lokal: terapkan migrasi dan buat migrasi baru
pnpm prisma migrate deploy  # server: terapkan migrasi yang belum dijalankan
pnpm prisma migrate status  # cek status migrasi (hanya membaca)
pnpm prisma studio          # GUI untuk melihat isi database
```

> Jangan menjalankan `migrate dev` atau `migrate reset` ke database server. `migrate reset` menghapus seluruh isinya.

## 🧪 Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Server pengembangan |
| `pnpm build` | `prisma generate` lalu build produksi |
| `pnpm start` | Jalankan hasil build |
| `pnpm lint` | Cek kode dengan ESLint |
| `pnpm format:check` / `pnpm format:write` | Cek / rapikan format dengan Prettier |
| `pnpm test` | Jalankan tes dengan Vitest |

## 🌐 Deploy

WastraNusa siap dijalankan di [Vercel](https://vercel.com/) dengan database [Neon](https://neon.tech/) (atau PostgreSQL lain).

1. Hubungkan repositori ke Vercel, lalu isi semua variabel di bagian [Konfigurasi](#️-konfigurasi) pada **Settings → Environment Variables**.
2. Pastikan `BETTER_AUTH_URL` sama persis dengan domain situs.
3. Terapkan migrasi ke database server sebelum men-deploy kode yang membutuhkannya: `pnpm prisma migrate deploy` dengan `DATABASE_URL` / `DIRECT_URL` mengarah ke database tersebut. Build Vercel hanya menjalankan `prisma generate && next build`, migrasi **tidak** otomatis.
4. Setelah deploy selesai, cek `https://<alamat-situs>/api/auth/ok`. Hasilnya harus `{"ok":true}`.

Perubahan variabel environment baru berlaku setelah *redeploy*.

## 🩺 Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| `P1001: Can't reach database server` | Database belum jalan atau URL salah | Jalankan Docker, periksa `DATABASE_URL` dan `DIRECT_URL` |
| Error `PrismaClient` tidak punya tabel atau properti baru | Prisma Client belum diperbarui | `pnpm prisma generate` |
| Login: *"alamat situs ini belum diizinkan"* | `BETTER_AUTH_URL` tidak sama dengan alamat yang dibuka | Samakan persis, lalu restart atau redeploy |
| Login: `404` di `/api/auth/sign-in/email` | `BETTER_AUTH_URL` memuat path | Isi hanya `https://<domain>` |
| Google: `redirect_uri_mismatch` | Alamat belum terdaftar di OAuth client | Daftarkan origin dan redirect URI, tunggu beberapa menit |
| Tabel tidak ditemukan | Migrasi belum diterapkan | `pnpm prisma migrate deploy` |
| Koneksi Neon gagal karena `channel_binding` | Opsi tidak didukung klien | Hapus `&channel_binding=require` dari URL |

## 📌 Catatan

- **Live chat** memakai Server-Sent Events dengan event bus di memori proses. Di lingkungan serverless seperti Vercel, pesan baru tidak diteruskan antar instance sehingga tidak *realtime*. Di `pnpm dev` dan server Node biasa berjalan normal.

## 🤝 Kontribusi

Kontribusi sangat disambut. Baca [panduan kontribusi](CONTRIBUTING.md) untuk alur kerja, format commit, dan standar kode.

## 📄 Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE).
