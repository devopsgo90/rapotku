# RaportKu - Task Breakdown

## Fase 1: Setup & Fondasi

- [x] Buat requirement.md
- [x] Buat task.md
- [x] **T1.1** Inisialisasi project Next.js + TypeScript
- [x] **T1.2** Setup Tailwind CSS + shadcn/ui
- [x] **T1.3** Setup Prisma + koneksi PostgreSQL (Supabase/Neon)
- [x] **T1.4** Definisikan schema Prisma (semua model)
- [x] **T1.5** Jalankan migrasi database awal
- [x] **T1.6** Setup NextAuth.js (Credentials provider, JWT session)
- [x] **T1.7** Buat middleware proteksi route berdasarkan role
- [x] **T1.8** Seed data admin default

---

## Fase 2: Autentikasi & Layout

- [x] **T2.1** Halaman login (form email + password)
- [x] **T2.2** Layout admin (sidebar navigasi, header, logout)
- [x] **T2.3** Layout orang tua (navigasi sederhana, header, logout)
- [x] **T2.4** Redirect otomatis berdasarkan role setelah login
- [x] **T2.5** Halaman unauthorized / 403

---

## Fase 3: Manajemen User (Admin)

- [x] **T3.1** API: CRUD user (POST, GET, DELETE)
- [x] **T3.2** Halaman daftar user (`/admin/users`)
- [x] **T3.3** Form tambah user baru (nama, email, password, link ke murid)
- [x] **T3.4** Tombol hapus user + konfirmasi
- [x] **T3.5** Fitur reset password user
- [x] **T3.6** Ganti password mandiri (admin & orang tua, di dashboard masing-masing)

---

## Fase 4: Manajemen Murid (Admin)

- [x] **T4.1** API: CRUD murid (POST, GET, PUT, DELETE)
- [x] **T4.2** Halaman daftar murid (`/admin/students`)
- [x] **T4.3** Form tambah/edit murid (nama, tanggal lahir, kelas)
- [x] **T4.4** Upload foto murid (Vercel Blob / Cloudinary)
- [x] **T4.5** Hubungkan murid ke akun orang tua
- [x] **T4.6** Halaman detail murid (`/admin/students/[id]`)
- [x] **T4.7** Tombol hapus murid + konfirmasi

---

## Fase 5: Manajemen Mata Pelajaran (Admin)

- [x] **T5.1** API: CRUD mata pelajaran
- [x] **T5.2** Halaman daftar mata pelajaran (`/admin/subjects`)
- [x] **T5.3** Form tambah mata pelajaran
- [x] **T5.4** Edit & hapus mata pelajaran

---

## Fase 6: Input Nilai (Admin)

- [x] **T6.1** API: CRUD nilai (per murid, per mapel, per periode)
- [x] **T6.2** Halaman input nilai (`/admin/grades`)
- [x] **T6.3** Pilih murid → pilih periode → form input nilai per mapel
- [x] **T6.4** Edit nilai yang sudah ada
- [x] **T6.5** Tabel rekap nilai per murid per periode

---

## Fase 7: Catatan Perkembangan (Admin)

- [x] **T7.1** API: CRUD catatan perkembangan
- [x] **T7.2** Halaman catatan perkembangan (`/admin/development-notes`)
- [x] **T7.3** Pilih murid → pilih bulan → form tulis catatan
- [x] **T7.4** Edit catatan yang sudah ada
- [x] **T7.5** Riwayat catatan per murid

---

## Fase 8: Status Pembayaran (Admin)

- [x] **T8.1** API: CRUD pembayaran
- [x] **T8.2** Halaman status pembayaran (`/admin/payments`)
- [x] **T8.3** Pilih murid → pilih periode → set status (Lunas/Belum/Sebagian)
- [x] **T8.4** Input nominal & tanggal bayar
- [x] **T8.5** Riwayat pembayaran per murid

---

## Fase 9: Portal Orang Tua (User)

- [x] **T9.1** API: endpoint read-only untuk data anak (by parentId)
- [x] **T9.2** Dashboard orang tua (`/parent`) — ringkasan data anak
- [x] **T9.3** Halaman detail anak (`/parent/children/[id]`)
- [x] **T9.4** Tab/section: Profil & foto anak
- [x] **T9.5** Tab/section: Nilai per periode
- [x] **T9.6** Tab/section: Catatan perkembangan per bulan
- [x] **T9.7** Tab/section: Status pembayaran per bulan

---

## Fase 10: Polish & Deploy

- [x] **T10.1** Responsive design (mobile-first)
- [x] **T10.2** Loading states & error handling
- [x] **T10.3** Validasi form (client + server)
- [x] **T10.4** Setup environment variables di Vercel
- [x] **T10.5** Deploy ke Vercel
- [x] **T10.6** Testing end-to-end (login, CRUD, view)
- [x] **T10.7** Buat akun admin pertama (seed production)

---

## Ringkasan

| Fase | Jumlah Task | Fokus                      |
| ---- | ----------- | -------------------------- |
| 1    | 8           | Setup & fondasi            |
| 2    | 5           | Auth & layout              |
| 3    | 5           | Manajemen user             |
| 4    | 7           | Manajemen murid            |
| 5    | 4           | Mata pelajaran             |
| 6    | 5           | Input nilai                |
| 7    | 5           | Catatan perkembangan       |
| 8    | 5           | Pembayaran                 |
| 9    | 7           | Portal orang tua           |
| 10   | 7           | Polish & deploy            |
| **Total** | **58** | -                          |
