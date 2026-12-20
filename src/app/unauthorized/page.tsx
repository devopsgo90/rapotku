import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-5xl font-black text-slate-200">403</p>
        <h1 className="mt-2 text-lg font-bold text-slate-900">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-slate-500">
          Halaman ini hanya bisa diakses oleh admin. Silakan kembali ke portal
          orang tua.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/parent"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Ke Portal Orang Tua
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Ganti Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
