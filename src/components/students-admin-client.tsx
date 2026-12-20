"use client";

import Link from "next/link";
import { useState, useActionState } from "react";
import { studentsAction } from "@/app/(admin)/admin/students/actions";

type Parent = { id: string; name: string; email: string };
type Student = {
  id: string;
  name: string;
  class: string | null;
  photoUrl: string | null;
  dateOfBirth: Date | null;
  parent: { id: string; name: string; email: string } | null;
  _count: { grades: number };
};

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

export function StudentsAdminClient({
  students,
  parents,
}: {
  students: Student[];
  parents: Parent[];
}) {
  const [state, formAction, pending] = useActionState(studentsAction, undefined);
  const [photoErr, setPhotoErr] = useState<string | null>(null);

  function checkPhoto(f: File | undefined) {
    if (f && f.size > 2 * 1024 * 1024)
      setPhotoErr(`Ukuran file ${(f.size / 1024 / 1024).toFixed(1)} MB — maksimal 2 MB.`);
    else setPhotoErr(null);
  }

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

      {/* Form tambah murid */}
      <form
        action={formAction}
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <input type="hidden" name="intent" value="create" />
        <h2 className="text-sm font-semibold text-slate-900">Tambah Murid</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="name"
            required
            placeholder="Nama murid"
            className={inputCls}
          />
          <input name="dateOfBirth" type="date" className={inputCls} />
          <input name="class" placeholder="Kelas (mis. 5 SD)" className={inputCls} />
          <select name="parentId" className={inputCls} defaultValue="">
            <option value="">— Orang tua (opsional) —</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.email})
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="text-sm text-slate-600">
            Foto (JPEG/PNG/WebP, maks 2 MB):{" "}
            <input
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => checkPhoto(e.target.files?.[0])}
              className="text-sm"
            />
          </label>
          <button
            disabled={pending || !!photoErr}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {pending ? "Menyimpan..." : "Tambah Murid"}
          </button>
        </div>
        {photoErr && (
          <p className="mt-2 text-xs text-red-600">{photoErr}</p>
        )}
      </form>

      {/* Tabel murid */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Foto</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Kelas</th>
              <th className="px-4 py-3">Orang Tua</th>
              <th className="px-4 py-3">Nilai</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Belum ada murid. Tambahkan lewat form di atas.
                </td>
              </tr>
            )}
            {students.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3">
                  {s.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.photoUrl}
                      alt={s.name}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                      {s.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {s.name}
                  {s.dateOfBirth && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      {new Date(s.dateOfBirth).toLocaleDateString("id-ID")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{s.class ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">
                  {s.parent?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">{s._count.grades}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/students/${s.id}`}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                    >
                      Detail
                    </Link>
                    <form
                      action={formAction}
                      className="inline"
                      onSubmit={(e) => {
                        if (
                          !window.confirm(
                            `Hapus murid ${s.name}? Nilai, catatan, dan pembayaran ikut terhapus.`
                          )
                        )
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
