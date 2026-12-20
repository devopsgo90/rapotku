# RaportKu - Dokumen Kebutuhan (Requirement)

## 1. Gambaran Umum

**RaportKu** adalah aplikasi web untuk mengelola rapor dan perkembangan murid les/bimbingan belajar. Admin (pengajar/pengelola les) dapat mengelola data murid, nilai, catatan perkembangan, dan status pembayaran. Orang tua murid (User) dapat melihat seluruh data anak mereka secara read-only.

Aplikasi di-deploy di **Vercel** menggunakan stack modern yang kompatibel (Next.js + serverless).

---

## 2. Teknologi & Arsitektur

| Komponen       | Teknologi                                      |
| -------------- | ---------------------------------------------- |
| Framework      | Next.js 14+ (App Router)                       |
| Bahasa         | TypeScript                                     |
| UI             | Tailwind CSS + shadcn/ui                       |
| Database       | PostgreSQL (Supabase / Neon)                   |
| ORM            | Prisma                                         |
| Autentikasi    | NextAuth.js (Credentials provider)             |
| Upload Foto    | Vercel Blob / Cloudinary                       |
| Deployment     | Vercel                                         |

---

## 3. Roles & Hak Akses

### 3.1 Admin
- Login ke dashboard admin
- Kelola user (tambah / hapus akun orang tua)
- Kelola data murid (tambah / edit / hapus)
- Upload foto murid
- Kelola mata pelajaran (tambah / hapus)
- Input & edit nilai per mata pelajaran per murid
- Tulis catatan perkembangan anak per bulan
- Kelola status pembayaran bulanan (periode les)

### 3.2 User (Orang Tua)
- Login ke portal orang tua
- Lihat profil & foto anak
- Lihat daftar mata pelajaran & nilai
- Lihat catatan perkembangan bulanan
- Lihat status pembayaran bulanan
- **Tidak bisa** menambah, mengubah, atau menghapus data apapun

---

## 4. Fitur Detail

### 4.1 Autentikasi
- Halaman login (email + password)
- Redirect berdasarkan role setelah login
- Proteksi route berdasarkan role (middleware)
- Logout

### 4.2 Manajemen User (Admin)
- Daftar semua user (orang tua)
- Tambah user baru (nama, email, password, hubungkan ke murid)
- Hapus user
- Reset password user

### 4.3 Manajemen Murid (Admin)
- Daftar semua murid
- Tambah murid (nama, tanggal lahir, kelas, foto)
- Edit data murid
- Upload / ganti foto murid
- Hapus murid
- Hubungkan murid ke akun orang tua (1 orang tua bisa punya >1 anak)

### 4.4 Manajemen Mata Pelajaran (Admin)
- Daftar mata pelajaran
- Tambah mata pelajaran baru
- Hapus mata pelajaran
- Edit nama mata pelajaran

### 4.5 Input Nilai (Admin)
- Pilih murid → pilih periode (bulan/tahun)
- Input nilai per mata pelajaran (angka 0-100)
- Edit nilai yang sudah diinput
- Tampilkan rekap nilai per periode

### 4.6 Catatan Perkembangan (Admin)
- Pilih murid → pilih bulan
- Tulis catatan narasi perkembangan anak
- Edit catatan yang sudah ada
- Riwayat catatan per bulan

### 4.7 Status Pembayaran (Admin)
- Pilih murid → pilih periode bulan
- Set status: Lunas / Belum Bayar / Sebagian
- Tambah catatan pembayaran (nominal, tanggal bayar)
- Riwayat pembayaran

### 4.8 Portal Orang Tua (User)
- Dashboard: ringkasan data anak
- Lihat profil & foto anak
- Lihat nilai per periode
- Lihat catatan perkembangan per bulan
- Lihat status pembayaran per bulan

---

## 5. Model Data (ERD Ringkas)

```
User
  - id (PK)
  - name
  - email (unique)
  - password (hashed)
  - role (ADMIN | USER)
  - createdAt

Student (Murid)
  - id (PK)
  - name
  - dateOfBirth
  - class
  - photoUrl
  - parentId (FK → User)
  - createdAt

Subject (Mata Pelajaran)
  - id (PK)
  - name
  - createdAt

Grade (Nilai)
  - id (PK)
  - studentId (FK → Student)
  - subjectId (FK → Subject)
  - period (bulan-tahun, misal "2027-01")
  - score (0-100)
  - createdAt

DevelopmentNote (Catatan Perkembangan)
  - id (PK)
  - studentId (FK → Student)
  - period (bulan-tahun)
  - content (text)
  - createdAt
  - updatedAt

Payment (Pembayaran)
  - id (PK)
  - studentId (FK → Student)
  - period (bulan-tahun)
  - status (PAID | UNPAID | PARTIAL)
  - amount
  - paidAt
  - note
  - createdAt
  - updatedAt
```

---

## 6. Halaman / Route

| Route                        | Role  | Deskripsi                          |
| ---------------------------- | ----- | ---------------------------------- |
| `/login`                     | All   | Halaman login                      |
| `/admin`                     | Admin | Dashboard admin                    |
| `/admin/users`               | Admin | Kelola akun orang tua              |
| `/admin/students`            | Admin | Kelola data murid                  |
| `/admin/students/[id]`       | Admin | Detail & edit murid                |
| `/admin/subjects`            | Admin | Kelola mata pelajaran              |
| `/admin/grades`              | Admin | Input & rekap nilai                |
| `/admin/development-notes`   | Admin | Catatan perkembangan               |
| `/admin/payments`            | Admin | Status pembayaran                  |
| `/parent`                    | User  | Dashboard orang tua                |
| `/parent/children/[id]`      | User  | Detail anak (nilai, catatan, bayar)|

---

## 7. Non-Functional Requirements

- **Responsif**: Mobile-first, bisa diakses via HP orang tua
- **Performa**: Halaman load < 2 detik (Vercel edge)
- **Keamanan**: Password di-hash (bcrypt), session JWT, route protection
- **Deployment**: Zero-config deploy ke Vercel via Git push
- **Database**: Managed PostgreSQL (Supabase free tier / Neon free tier)
