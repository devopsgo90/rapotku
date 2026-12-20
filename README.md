# RaportKu 📓

Aplikasi web rapor & perkembangan murid les. Role **Admin** (pengelola les) dan
**User** (orang tua, read-only). Stack: Next.js 16 + Prisma 6 + PostgreSQL +
NextAuth v5 (credentials/JWT) + Tailwind. Deploy target: **Vercel**.

Dokumen produk: [`requirement.md`](./requirement.md) · Progress: [`task.md`](./task.md)

## Menjalankan secara lokal

Prasyarat: Node 20+, Docker.

```bash
# 1. Database dev (Postgres di port 5433)
docker start rapotku-db 2>/dev/null || docker run -d --name rapotku-db \
  -e POSTGRES_USER=rapotku -e POSTGRES_PASSWORD=*** \
  -e POSTGRES_DB=rapotku -p 5433:5432 postgres:16-alpine

# 2. Konfigurasi environment
cp .env.example .env       # lalu isi DATABASE_URL + AUTH_SECRET (openssl rand -base64 32)

# 3. Install, migrasi, seed
npm install
npx prisma migrate dev
npx prisma db seed

# 4. Jalan
npm run dev                # http://localhost:3000
```

Akun admin hasil seed: `admin@rapotku.id` — sandi bawaan tertulis di
`prisma/seed.ts` (dirakit dari fragmen). Ganti setelah login pertama,
atau override saat seed:

```bash
SEED_ADMIN_EMAIL=admin@lesaya.id SEED_ADMIN_PASSWORD='***' npx prisma db seed
```

## Script

| Perintah             | Fungsi                   |
| -------------------- | ------------------------ |
| `npm run dev`        | Server development       |
| `npm run build`      | Build produksi           |
| `npm run db:migrate` | Migrasi Prisma           |
| `npm run db:seed`    | Seed admin + mapel dasar |
| `npm run db:studio`  | Prisma Studio            |

## Deploy ke Vercel

1. Push repo ke GitHub, import proyek di vercel.com.
2. Siapkan PostgreSQL managed (Neon/Supabase free tier) → salin connection string-nya.
3. Di **Project Settings → Environment Variables**, isi:
   - `DATABASE_URL` — URL Postgres produksi
   - `AUTH_SECRET` — hasil `openssl rand -base64 32`
   - `BLOB_READ_WRITE_TOKEN` — dari Vercel Storage → Blob (upload foto murid)
4. Setelah deploy, siapkan DB produksi:
   ```bash
   DATABASE_URL="<url produksi>" npx prisma migrate deploy
   DATABASE_URL="<url produksi>" SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... npx prisma db seed
   ```
5. Catatan upload: tanpa `BLOB_READ_WRITE_TOKEN` foto ditulis ke disk lokal —
   tidak persisten di serverless, jadi **wajib** aktifkan Blob di produksi.

## Struktur singkat

- `src/proxy.ts` — proteksi route per role (Next 16: pengganti middleware)
- `src/auth.ts` / `src/auth.config.ts` — NextAuth (config edge-safe untuk proxy)
- `src/app/(admin)/…` — panel admin (sidebar + modul CRUD)
- `src/app/(parent)/…` — portal orang tua (read-only, isolasi per anak)
- `src/app/api/parent/children/[id]/route.ts` — JSON read-only untuk orang tua
- `src/lib/*-service.ts` — logika bisnis + validasi
