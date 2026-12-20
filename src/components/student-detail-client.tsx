"use client";

import { useState, useActionState } from "react";
import { studentsAction } from "@/app/(admin)/admin/students/actions";

type Student = {
  id: string;
  name: string;
  class: string | null;
  dateOfBirth: Date | null;
  parentId: string | null;
  photoUrl: string | null;
};
type Parent = { id: string; name: string; email: string };

const inputCls =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

function toDateInput(d: Date | null): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function StudentDetailClient({
  student,
  parents,
}: {
  student: Student;
  parents: Parent[];
}) {
  const [state, formAction, pending] = useActionState(studentsAction, undefined);
  const [photoErr, setPhotoErr] = useState<string | null>(null);

  function checkPhoto(f: File | undefined) {
    if (f && f.size > 2 * 1024 * 1024)
      setPhotoErr(`Ukuran file ${(f.size / 1024 / 1024).toFixed(1)} MB — maksimal 2 MB, pilih file lain.`);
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Edit data */}
        <form
          action={formAction}
          className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2"
        >
          <input type="hidden" name="intent" value="update" />
          <input type="hidden" name="id" value={student.id} />
          <h2 className="text-sm font-semibold text-slate-900">Edit Data Murid</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-500">
              Nama
              <input
                name="name"
                required
                defaultValue={student.name}
                className={`mt-1 w-full ${inputCls}`}
              />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Tanggal lahir
              <input
                name="dateOfBirth"
                type="date"
                defaultValue={toDateInput(student.dateOfBirth)}
                className={`mt-1 w-full ${inputCls}`}
              />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Kelas
              <input
                name="class"
                defaultValue={student.class ?? ""}
                className={`mt-1 w-full ${inputCls}`}
              />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Akun orang tua
              <select
                name="parentId"
                defaultValue={student.parentId ?? ""}
                className={`mt-1 w-full ${inputCls}`}
              >
                <option value="">— Tidak terhubung —</option>
                {parents.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.email})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            disabled={pending}
            className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {pending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>

        {/* Foto */}
        <form
          action={formAction}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <input type="hidden" name="intent" value="setPhoto" />
          <input type="hidden" name="id" value={student.id} />
          <h2 className="text-sm font-semibold text-slate-900">Foto Murid</h2>
          <div className="mt-3 flex justify-center">
            {student.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={student.photoUrl}
                alt={student.name}
                className="h-28 w-28 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-28 w-28 items-center justify-center rounded-full bg-slate-100 text-3xl font-bold text-slate-400">
                {student.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <input
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => checkPhoto(e.target.files?.[0])}
            className="mt-3 w-full text-sm"
          />
          {photoErr ? (
            <p className="mt-1 text-[11px] text-red-600">{photoErr}</p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-400">
              JPEG/PNG/WebP, maksimal 2 MB.
            </p>
          )}
          <button
            disabled={pending || !!photoErr}
            className="mt-3 w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {pending ? "Mengunggah..." : "Upload / Ganti Foto"}
          </button>
        </form>
      </div>
    </div>
  );
}
