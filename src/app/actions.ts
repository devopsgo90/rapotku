"use server";

import { auth, signOut } from "@/auth";
import { changeOwnPassword } from "@/lib/users-service";

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

export type PasswordState = { error?: string; notice?: string };

export async function changePasswordAction(
  _prev: PasswordState | undefined,
  formData: FormData
): Promise<PasswordState> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "Sesi berakhir — silakan login ulang." };
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (next !== confirm) return { error: "Konfirmasi password baru tidak cocok." };
  try {
    await changeOwnPassword(session.user.id, current, next);
    return {
      notice:
        "Password berhasil diganti. Sesi yang aktif di perangkat lain tetap berlaku sampai masa session berakhir.",
    };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mengganti password." };
  }
}
