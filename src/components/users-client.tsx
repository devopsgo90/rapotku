"use client";

import { useActionState } from "react";
import { usersAction } from "@/app/(admin)/admin/users/actions";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  createdAt: string;
  children: { id: string; name: string }[];
};

export function UsersClient({
  users,
  students,
}: {
  users: UserRow[];
  students: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(usersAction, undefined);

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

      {/* Tambah user */}
      <form action={formAction} className="rounded-xl border border-slate-200 bg-white p-5">
        <input type="hidden" name="intent" value="add" />
        <h2 className="text-sm font-semibold text-slate-900">
          Tambah User Orang Tua
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <input
            name="name"
            required
            placeholder="Nama lengkap"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
          />
          <input
            name="initialPw"
            required
            minLength={6}
            type="password"
            placeholder="Sandi awal (min 6 karakter)"
            autoComplete="new-password"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
          />
        </div>
        {students.length > 0 && (
          <div className="mt-3">
            <label className="block text-xs font-medium text-slate-500">
              Hubungkan ke murid (opsional, Ctrl/Cmd untuk pilih banyak)
            </label>
            <select
              name="studentIds"
              multiple
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <button
          disabled={pending}
          className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Tambah User"}
        </button>
      </form>

      {/* Daftar user */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Anak Terhubung</th>
              <th className="px-4 py-3">Dibuat</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                      u.role === "ADMIN"
                        ? "bg-sky-100 text-sky-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {u.children.length
                    ? u.children.map((c) => c.name).join(", ")
                    : "—"}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(u.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <form action={formAction} className="inline">
                      <input type="hidden" name="intent" value="reset" />
                      <input type="hidden" name="id" value={u.id} />
                      <button
                        disabled={pending}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                      >
                        Reset Sandi
                      </button>
                    </form>
                    {u.role !== "ADMIN" && (
                      <form
                        action={formAction}
                        className="inline"
                        onSubmit={(e) => {
                          if (
                            !window.confirm(
                              `Hapus user ${u.email}? Murid yang terhubung akan dilepas (data murid tetap ada).`
                            )
                          )
                            e.preventDefault();
                        }}
                      >
                        <input type="hidden" name="intent" value="delete" />
                        <input type="hidden" name="id" value={u.id} />
                        <button
                          disabled={pending}
                          className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </form>
                    )}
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
