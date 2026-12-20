"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  createSubject,
  deleteSubject,
  updateSubject,
} from "@/lib/subjects-service";

export type SubjectsState = {
  tag?: string;
  error?: string;
  notice?: string;
};

function fdStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function subjectsAction(
  _prev: SubjectsState | undefined,
  fd: FormData
): Promise<SubjectsState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = fdStr(fd, "intent");
  try {
    if (intent === "add") {
      const s = await createSubject(fdStr(fd, "name"));
      revalidatePath("/admin/subjects");
      return { tag: intent, notice: `Mata pelajaran ${s.name} ditambahkan.` };
    }
    if (intent === "update") {
      const s = await updateSubject(fdStr(fd, "id"), fdStr(fd, "name"));
      revalidatePath("/admin/subjects");
      return { tag: intent, notice: `Nama diubah menjadi ${s.name}.` };
    }
    if (intent === "delete") {
      await deleteSubject(fdStr(fd, "id"));
      revalidatePath("/admin/subjects");
      return { tag: intent, notice: "Mata pelajaran dihapus." };
    }
    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent,
      error: e instanceof Error ? e.message : "Gagal memproses permintaan.",
    };
  }
}
