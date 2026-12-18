# Berkontribusi ke WastraNusa

Terima kasih sudah tertarik berkontribusi ke WastraNusa. Dokumen ini menjelaskan cara menyiapkan lingkungan, alur kerja, dan standar kode yang dipakai di repositori ini.

## Daftar Isi

- [Cara Berkontribusi](#cara-berkontribusi)
- [Menyiapkan Lingkungan](#menyiapkan-lingkungan)
- [Struktur Proyek](#struktur-proyek)
- [Alur Kerja Git](#alur-kerja-git)
- [Pull Request](#pull-request)
- [Standar Kode](#standar-kode)
- [Pengujian](#pengujian)
- [Perubahan Database](#perubahan-database)

## Cara Berkontribusi

### 🐛 Melaporkan bug

Periksa dulu [daftar issue](https://github.com/Fzzrr/WastraNusa/issues) agar tidak ada duplikat, lalu buat issue dengan [template bug](.github/ISSUE_TEMPLATE/bug_report.md). Laporan yang baik memuat:

- judul yang jelas
- langkah untuk mereproduksi
- perilaku yang diharapkan dan yang terjadi
- screenshot bila perlu
- lingkungan (sistem operasi, browser, versi)

### 💡 Mengusulkan fitur

Gunakan [template fitur](.github/ISSUE_TEMPLATE/feature_request.md). Jelaskan masalah yang ingin diselesaikan, solusi yang diusulkan, dan alternatif yang sudah dipertimbangkan.

### 🔒 Masalah keamanan

Jangan melaporkan kerentanan lewat issue publik. Hubungi pemilik repositori secara langsung.

## Menyiapkan Lingkungan

Prasyarat: Node.js 22+, pnpm 10+, Git, dan Docker (untuk database lokal).

```bash
git clone https://github.com/Fzzrr/WastraNusa.git
cd WastraNusa
pnpm install                       # juga memasang hook Husky
cp .env.example .env               # lalu isi nilainya
docker compose -f docker/dev/docker-compose.yml up -d database
pnpm prisma generate
pnpm prisma migrate deploy
pnpm dev
```

Penjelasan variabel `.env`, data contoh, dan akun uji ada di [README](README.md). Jangan pernah meng-commit file `.env` atau key asli.

## Struktur Proyek

```text
src/
├── app/            Halaman dan route API (Next.js App Router)
│   ├── (public-page)/   Katalog, ensiklopedia, toko, chat, pencarian
│   ├── admin/ seller/ profile/ cart/   Area per peran
│   └── api/             Route handler
├── components/     Komponen UI (shadcn/ui dan komponen fitur)
├── hooks/          Hook data (TanStack Query) dan UI
├── services/       Logika bisnis
├── repositories/   Akses database (Prisma)
├── schemas/        Validasi Zod
├── lib/            Utilitas: auth, midtrans, gemini, logger, dll.
└── types/
prisma/             Skema, migrasi, dan data contoh
tests/              Tes Vitest, strukturnya mengikuti src/
docker/dev/         Docker Compose untuk pengembangan
```

Alurnya: **route handler → service → repository → Prisma**. Validasi input dengan Zod di route, aturan bisnis di service, query database hanya di repository.

## Alur Kerja Git

| Branch | Fungsi |
|---|---|
| `main` | Kode stabil, mengikuti rilis |
| `dev` | Integrasi pekerjaan sebelum masuk `main` |
| `feat/…`, `fix/…`, `docs/…`, `refactor/…` | Branch kerja Anda, dibuat dari `dev` |

```bash
git checkout dev && git pull
git checkout -b feat/nama-fitur
```

### Pesan commit

Gunakan [Conventional Commits](https://www.conventionalcommits.org/) dengan format `tipe(scope): deskripsi`. Deskripsi boleh dalam bahasa Indonesia atau Inggris.

| Tipe | Untuk |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `refactor` | Perubahan kode tanpa mengubah perilaku |
| `perf` | Peningkatan performa |
| `test` | Menambah atau memperbaiki tes |
| `docs` | Dokumentasi |
| `chore` | Pemeliharaan (dependensi, konfigurasi, dll.) |

Contoh dari repositori ini:

```text
fix(article): hitung kunjungan lewat endpoint terpisah
perf: prefetch halaman pertama katalog dan ensiklopedia di server
chore(deps): perbarui dependensi dalam rentang semver
```

## Pull Request

Sebelum membuka PR, pastikan semuanya lulus secara lokal:

```bash
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

Lalu:

1. Push branch Anda dan buka PR ke branch **`dev`**. Perubahan masuk `main` lewat PR dari `dev`.
2. Isi [template PR](.github/pull_request_template.md): apa yang berubah, mengapa, dan screenshot untuk perubahan tampilan.
3. Tunggu CI selesai. Workflow [CI](.github/workflows/ci.yml) menjalankan lint, Prettier, migrasi, tes, dan build. PR tidak boleh di-merge jika CI gagal.
4. Tanggapi komentar review, lalu merge setelah disetujui.

Satu PR sebaiknya membahas satu hal. Perbarui dokumentasi (README, `.env.example`) bila perubahan Anda memengaruhinya.

## Standar Kode

- **Format dan lint** otomatis: Husky menjalankan `lint-staged` (ESLint dan Prettier) pada setiap commit. Untuk merapikan manual: `pnpm format:write`.
- **TypeScript** dengan tipe yang jelas, hindari `any`.
- **Import** diurutkan oleh plugin Prettier, tidak perlu diatur manual.
- **Komponen UI** memakai shadcn/ui dan Tailwind CSS. Tambah komponen baru dengan `pnpm dlx shadcn@latest add <nama>`.
- **Data di klien** diambil lewat TanStack Query, bukan `useEffect` + `fetch`.
- **Nama** yang jelas lebih baik daripada komentar. Beri komentar hanya untuk menjelaskan *mengapa*.
- Jangan menaruh secret, token, atau data pribadi di kode, tes, maupun commit.

## Pengujian

Tes memakai [Vitest](https://vitest.dev/) dan ada di folder `tests/` dengan struktur yang mengikuti `src/`.

```bash
pnpm test                 # mode watch
pnpm vitest run           # sekali jalan
pnpm vitest run --coverage
```

- Fitur baru wajib disertai tes, dan perbaikan bug sebaiknya disertai tes regresi.
- Tes harus deterministik. Mock layanan eksternal (Midtrans, Gemini, SMTP).
- Tes yang mengakses database ditandai tag `db` dan berjalan jika `TEST_DATABASE_URL` diisi dengan database **khusus tes** yang boleh dikosongkan. Jangan arahkan ke database yang berisi data penting.

## Perubahan Database

1. Ubah [prisma/schema.prisma](prisma/schema.prisma).
2. Buat migrasi di database lokal: `pnpm prisma migrate dev --name deskripsi_singkat`.
3. Sertakan folder migrasi yang dihasilkan di PR.
4. Jangan menjalankan `migrate dev` atau `migrate reset` ke database server. Di server gunakan `pnpm prisma migrate deploy`.
5. Migrasi harus diterapkan ke database tujuan **sebelum** kode yang membutuhkannya di-deploy.

---

Terima kasih sudah berkontribusi! 🎉
