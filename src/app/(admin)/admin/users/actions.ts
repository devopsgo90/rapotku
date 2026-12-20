"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  createUser,
  deleteUser,
  resetUserPassword,
} from "@/lib/users-service";

export type UsersState = {
  tag?: "add" | "delete" | "reset";
  error?: string;
  notice?: string;
};

/** Satu dispatcher untuk semua form halaman user (intent = add|delete|reset). */
export async function usersAction(
  _prev: UsersState | undefined,
  fd: FormData
): Promise<UsersState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = String(fd.get("intent") ?? "");

  try {
    if (intent === "add") {
      const u = await createUser({
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        plain: String(fd.get("initialPw") ?? ""),
        studentIds: fd.getAll("studentIds").map(String).filter(Boolean),
      });
      revalidatePath("/admin/users");
      return { tag: "add", notice: `User ${u.email} berhasil ditambahkan.` };
    }

    if (intent === "delete") {
      await deleteUser(String(fd.get("id") ?? ""));
      revalidatePath("/admin/users");
      return { tag: "delete", notice: "User berhasil dihapus." };
    }

    if (intent === "reset") {
      const plain = await resetUserPassword(String(fd.get("id") ?? ""));
      return {
        tag: "reset",
        notice: `Sandi baru sementara untuk dibagikan (hanya tampil sekali): ${plain}`,
      };
    }

    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent === "add" ? "add" : intent === "delete" ? "delete" : "reset",
      error: e instanceof Error ? e.message : "Gagal memproses permintaan.",
    };
  }
}
