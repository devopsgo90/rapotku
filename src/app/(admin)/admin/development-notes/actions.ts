"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { deleteNote, saveNote } from "@/lib/notes-service";

export type NotesState = { tag?: string; error?: string; notice?: string };

function fdStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function notesAction(
  _prev: NotesState | undefined,
  fd: FormData
): Promise<NotesState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = fd.get("doDelete") ? "delete" : fdStr(fd, "intent");
  const studentId = fdStr(fd, "studentId");
  const period = fdStr(fd, "period");
  try {
    if (intent === "save") {
      await saveNote(studentId, period, fdStr(fd, "content"));
      revalidatePath("/admin/development-notes");
      return { tag: intent, notice: "Catatan tersimpan." };
    }
    if (intent === "delete") {
      await deleteNote(studentId, period);
      revalidatePath("/admin/development-notes");
      return { tag: intent, notice: "Catatan dihapus." };
    }
    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent,
      error: e instanceof Error ? e.message : "Gagal memproses permintaan.",
    };
  }
}
