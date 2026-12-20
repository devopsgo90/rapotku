"use client";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <h2 className="text-base font-bold text-red-700">Terjadi kesalahan</h2>
      <p className="mt-1 text-sm text-red-600">
        Data gagal dimuat. Muat ulang halaman, atau keluar lalu masuk kembali.
      </p>
      {error.digest && (
        <p className="mt-2 text-[11px] text-red-400">kode: {error.digest}</p>
      )}
      <button
        onClick={reset}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
      >
        Coba lagi
      </button>
    </div>
  );
}
