"use client";

import Link from "next/link";
import { useActionState } from "react";
import { paymentsAction } from "@/app/(admin)/admin/payments/actions";

type Student = { id: string; name: string; class: string | null };
type PaymentRow = {
  status: "PAID" | "UNPAID" | "PARTIAL";
  amount: number | null;
  paidAt: Date | null;
  note: string | null;
};
type Overview = { student: Student; payment: PaymentRow | null };

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export const STATUS_LABEL: Record<PaymentRow["status"], string> = {
  PAID: "Lunas",
  UNPAID: "Belum Bayar",
  PARTIAL: "Sebagian",
};

export function StatusBadge({ p }: { p: PaymentRow | null }) {
  if (!p)
    return (
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-400">
        —
      </span>
    );
  const cls =
    p.status === "PAID"
      ? "bg-emerald-100 text-emerald-700"
      : p.status === "PARTIAL"
        ? "bg-amber-100 text-amber-700"
        : "bg-red-100 text-red-600";
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${cls}`}>
      {STATUS_LABEL[p.status]}
    </span>
  );
}

export function PaymentsClient({
  students,
  period,
  selectedStudent,
  overview,
  row,
  history,
}: {
  students: Student[];
  period: string;
  selectedStudent: string;
  overview: Overview[];
  row: PaymentRow | null;
  history: ({ period: string } & PaymentRow)[];
}) {
  const [state, formAction, pending] = useActionState(paymentsAction, undefined);
  const editing = !!selectedStudent && !!period;

  return (
    <div className="space-y-6">
      {/* Filter periode + murid */}
      <form
        action="/admin/payments"
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <label className="text-xs font-medium text-slate-500">
          Periode bulan
          <input
            name="period"
            type="month"
            defaultValue={period}
            className={`mt-1 block ${inputCls}`}
          />
        </label>
        <label className="text-xs font-medium text-slate-500">
          Edit khusus satu murid (opsional)
          <select
            name="student"
            defaultValue={selectedStudent}
            className={`mt-1 block w-56 ${inputCls}`}
          >
            <option value="">— lihat semua —</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.class ? ` (${s.class})` : ""}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900">
          Tampilkan
        </button>
      </form>

      {!period && (
        <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-500">
          Pilih bulan untuk melihat rekap pembayaran seluruh murid.
        </p>
      )}

      {period && (
        <>
          {state?.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {state.error}
            </p>
          )}
          {state?.notice && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {state.notice}
            </p>
          )}

          {/* Form edit satu murid */}
          {editing && (
            <form
              key={`${selectedStudent}-${period}`}
              action={formAction}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <input type="hidden" name="intent" value="save" />
              <input type="hidden" name="studentId" value={selectedStudent} />
              <input type="hidden" name="period" value={period} />
              <h2 className="text-sm font-semibold text-slate-900">
                Status Pembayaran — {period}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium text-slate-500">
                  Status
                  <select
                    name="status"
                    defaultValue={row?.status ?? "UNPAID"}
                    className={`mt-1 w-full ${inputCls}`}
                  >
                    <option value="UNPAID">Belum Bayar</option>
                    <option value="PARTIAL">Sebagian</option>
                    <option value="PAID">Lunas</option>
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-500">
                  Nominal dibayar (Rp)
                  <input
                    name="amount"
                    type="number"
                    min={0}
                    step={1000}
                    defaultValue={row?.amount ?? ""}
                    className={`mt-1 w-full ${inputCls}`}
                  />
                </label>
                <label className="text-xs font-medium text-slate-500">
                  Tanggal bayar (kosongkan = hari ini jika Lunas)
                  <input
                    name="paidAt"
                    type="date"
                    defaultValue={
                      row?.paidAt ? new Date(row.paidAt).toISOString().slice(0, 10) : ""
                    }
                    className={`mt-1 w-full ${inputCls}`}
                  />
                </label>
                <label className="text-xs font-medium text-slate-500">
                  Catatan
                  <input
                    name="note"
                    maxLength={200}
                    defaultValue={row?.note ?? ""}
                    placeholder="mis. transfer via BCA"
                    className={`mt-1 w-full ${inputCls}`}
                  />
                </label>
              </div>
              <button
                disabled={pending}
                className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan Status"}
              </button>
            </form>
          )}

          {/* Rekap semua murid bulan ini */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Murid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Tgl Bayar</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {overview.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      Belum ada murid.
                    </td>
                  </tr>
                )}
                {overview.map(({ student: s, payment: p }) => (
                  <tr key={s.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {s.name}
                      {s.class && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {s.class}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge p={p} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p?.amount != null ? rupiah(p.amount) : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p?.paidAt
                        ? new Date(p.paidAt).toLocaleDateString("id-ID")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/payments?period=${period}&student=${s.id}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                      >
                        Ubah
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Riwayat murid terpilih */}
          {editing && history.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">
                Riwayat Pembayaran Murid Ini
              </h2>
              <table className="mt-3 w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2">Periode</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Nominal</th>
                    <th className="py-2">Catatan</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.period} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 text-slate-700">{h.period}</td>
                      <td className="py-2">
                        <StatusBadge p={h} />
                      </td>
                      <td className="py-2 text-slate-600">
                        {h.amount != null ? rupiah(h.amount) : "—"}
                      </td>
                      <td className="py-2 text-slate-500">{h.note ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
