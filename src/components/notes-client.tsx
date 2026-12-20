"use client";

import { useActionState } from "react";
import { notesAction } from "@/app/(admin)/admin/development-notes/actions";

type Student = { id: string; name: string; class: string | null };
type Note = { period: string; content: string; updatedAt: Date };

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

export function NotesClient({
  students,
  selectedStudent,
  selectedPeriod,
  current,
  history,
}: {
  students: Student[];
  selectedStudent: string;
  selectedPeriod: string;
  current: Note | null;
  history: Note[];
}) {
  const [state, formAction, pending] = useActionState(notesAction, undefined);
  const ready = !!selectedStudent && !!selectedPeriod;

  return (
    <div className="space-y-6">
      <form
        action="/admin/development-notes"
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
          Bulan catatan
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
      </form>

      {!ready && (
        <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-500">
          Pilih murid dan bulan untuk menulis catatan perkembangan.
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

          <form
            key={`${selectedStudent}-${selectedPeriod}`}
            action={formAction}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <input type="hidden" name="intent" value="save" />
            <input type="hidden" name="studentId" value={selectedStudent} />
            <input type="hidden" name="period" value={selectedPeriod} />
            <h2 className="text-sm font-semibold text-slate-900">
              Catatan Perkembangan — {selectedPeriod}
              {current ? " (memperbarui catatan yang ada)" : ""}
            </h2>
            <textarea
              name="content"
              required
              rows={6}
              maxLength={2000}
              defaultValue={current?.content ?? ""}
              placeholder="Contoh: Bulan ini Ananda lebih percaya diri memimpin diskusi kelompok, perlu penguatan di perkalian pecahan..."
              className={`mt-3 w-full resize-y ${inputCls}`}
            />
            <div className="mt-3 flex gap-2">
              <button
                disabled={pending}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan Catatan"}
              </button>
              {current && (
                <button
                  name="doDelete"
                  value="1"
                  disabled={pending}
                  onClick={(e) => {
                    if (!window.confirm("Hapus catatan bulan ini?"))
                      e.preventDefault();
                  }}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Hapus
                </button>
              )}
            </div>
          </form>

          {history.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">
                Riwayat Catatan
              </h2>
              <ul className="mt-3 space-y-3">
                {history.map((n) => (
                  <li key={n.period} className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">
                      {n.period} · diperbarui{" "}
                      {new Date(n.updatedAt).toLocaleDateString("id-ID")}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                      {n.content}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
