"use client";

import { useActionState } from "react";
import { gradesAction } from "@/app/(admin)/admin/grades/actions";

type Student = { id: string; name: string; class: string | null };
type MatrixRow = { subjectId: string; name: string; score: number | null };
type Summary = {
  count: number;
  avg: number;
  min: number;
  max: number;
  items: { name: string; score: number }[];
} | null;

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

export function GradesClient({
  students,
  selectedStudent,
  selectedPeriod,
  matrix,
  summary,
  gradedPeriods,
}: {
  students: Student[];
  selectedStudent: string;
  selectedPeriod: string;
  matrix: MatrixRow[];
  summary: Summary;
  gradedPeriods: string[];
}) {
  const [state, formAction, pending] = useActionState(gradesAction, undefined);
  const ready = !!selectedStudent && /^\d{4}-\d{2}$/.test(selectedPeriod);

  return (
    <div className="space-y-6">
      {/* Filter murid + periode */}
      <form
        action="/admin/grades"
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <label className="text-xs font-medium text-slate-500">
          Murid
          <select
            name="student"
            defaultValue={selectedStudent}
            className={`mt-1 block w-56 ${inputCls}`}
          >
            <option value="">— Pilih murid —</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.class ? ` (${s.class})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          Periode (bulan)
          <input
            name="period"
            type="month"
            defaultValue={selectedPeriod}
            className={`mt-1 block ${inputCls}`}
          />
        </label>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900">
          Tampilkan
        </button>
        {gradedPeriods.length > 0 && (
          <span className="pb-2 text-xs text-slate-400">
            Periode sudah dinilai: {gradedPeriods.join(", ")}
          </span>
        )}
      </form>

      {!ready && (
        <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-500">
          Pilih murid dan periode (bulan) di atas untuk mulai menginput nilai.
        </p>
      )}

      {ready && (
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

          {matrix.length === 0 ? (
            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Belum ada mata pelajaran — tambahkan dulu di halaman{" "}
              <a href="/admin/subjects" className="underline font-semibold">
                Mata Pelajaran
              </a>
              .
            </p>
          ) : (
            <form action={formAction} className="rounded-xl border border-slate-200 bg-white p-5">
              <input type="hidden" name="intent" value="save" />
              <input type="hidden" name="studentId" value={selectedStudent} />
              <input type="hidden" name="period" value={selectedPeriod} />
              <h2 className="text-sm font-semibold text-slate-900">
                Nilai — {selectedPeriod}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Kosongkan kolom untuk menghapus nilai mapel tersebut.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matrix.map((m) => (
                  <label
                    key={m.subjectId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <span className="text-sm text-slate-700">{m.name}</span>
                    <input
                      name={`score_${m.subjectId}`}
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      defaultValue={m.score ?? ""}
                      className={`w-24 ${inputCls}`}
                    />
                  </label>
                ))}
              </div>
              <button
                disabled={pending}
                className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan Nilai"}
              </button>
            </form>
          )}

          {summary && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">
                Rekap — {selectedPeriod}
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-900">{summary.avg}</p>
                  <p className="text-xs text-slate-500">Rata-rata</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-900">{summary.min}</p>
                  <p className="text-xs text-slate-500">Terendah</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-900">{summary.max}</p>
                  <p className="text-xs text-slate-500">Tertinggi</p>
                </div>
              </div>
              <table className="mt-4 w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2">Mata Pelajaran</th>
                    <th className="py-2 text-right">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.items.map((i) => (
                    <tr key={i.name} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 text-slate-700">{i.name}</td>
                      <td className="py-2 text-right font-semibold text-slate-900">
                        {i.score}
                      </td>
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
