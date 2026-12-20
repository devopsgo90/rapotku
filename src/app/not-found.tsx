import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-5xl font-black text-slate-200">404</p>
        <h1 className="mt-2 text-lg font-bold text-slate-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Alamat salah ketik, atau data ini sudah dihapus / bukan milik Anda.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
        >
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
