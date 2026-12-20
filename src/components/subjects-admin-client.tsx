"use client";

import { useActionState } from "react";
import { subjectsAction } from "@/app/(admin)/admin/subjects/actions";

type Subject = {
  id: string;
  name: string;
  createdAt: Date;
  _count: { grades: number };
};

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

export function SubjectsAdminClient({ subjects }: { subjects: Subject[] }) {
  const [state, formAction, pending] = useActionState(subjectsAction, undefined);

  return (
    <div className="space-y-6">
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

      <form action={formAction} className="rounded-xl border border-slate-200 bg-white p-5">
        <input type="hidden" name="intent" value="add" />
        <h2 className="text-sm font-semibold text-slate-900">Tambah Mata Pelajaran</h2>
        <div className="mt-3 flex gap-3">
          <input
            name="name"
            required
            placeholder="mis. Bahasa Inggris"
            className={`w-full max-w-sm ${inputCls}`}
          />
          <button
            disabled={pending}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {pending ? "Menyimpan..." : "Tambah"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Terpakai di Nilai</th>
              <th className="px-4 py-3">Dibuat</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {subjects.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  Belum ada mata pelajaran.
                </td>
              </tr>
            )}
            {subjects.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{s.name}</td>
                <td className="px-4 py-3 text-slate-600">{s._count.grades}</td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(s.createdAt).toLocaleDateString("id-ID")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <details className="relative">
                      <summary className="cursor-pointer list-none rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100">
                        Ubah
                      </summary>
                      <form
                        action={formAction}
                        className="absolute right-0 top-7 z-10 flex gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-lg"
                      >
                        <input type="hidden" name="intent" value="update" />
                        <input type="hidden" name="id" value={s.id} />
                        <input
                          name="name"
                          defaultValue={s.name}
                          className={`w-44 ${inputCls}`}
                        />
                        <button
                          disabled={pending}
                          className="rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                        >
                          Simpan
                        </button>
                      </form>
                    </details>
                    <form
                      action={formAction}
                      onSubmit={(e) => {
                        if (!window.confirm(`Hapus mata pelajaran ${s.name}?`))
                          e.preventDefault();
                      }}
                    >
                      <input type="hidden" name="intent" value="delete" />
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        disabled={pending}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
