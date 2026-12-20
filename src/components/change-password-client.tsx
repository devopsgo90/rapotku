"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePasswordAction } from "@/app/actions";

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500";

export function ChangePasswordCard() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Bersihkan input hanya setelah sukses, agar pesan error tidak menghapus ketikan.
  useEffect(() => {
    if (state?.notice) formRef.current?.reset();
  }, [state]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-900">
        Ganti Password
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Disarankan segera ganti password bawaan setelah login pertama.
      </p>
      {state?.error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state?.notice && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.notice}
        </p>
      )}
      <form ref={formRef} action={formAction} className="mt-3 space-y-3">
        <label className="block text-xs font-medium text-slate-500">
          Password lama
          <input name="current" type="password" required className={inputCls} />
        </label>
        <label className="block text-xs font-medium text-slate-500">
          Password baru (min. 6 karakter)
          <input name="next" type="password" required className={inputCls} />
        </label>
        <label className="block text-xs font-medium text-slate-500">
          Konfirmasi password baru
          <input name="confirm" type="password" required className={inputCls} />
        </label>
        <button
          disabled={pending}
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Ganti Password"}
        </button>
      </form>
    </div>
  );
}
