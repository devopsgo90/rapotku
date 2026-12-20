"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  createStudent,
  deleteStudent,
  setStudentPhoto,
  updateStudent,
} from "@/lib/students-service";

export type StudentsState = {
  tag?: string;
  error?: string;
  notice?: string;
};

function fdStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

/** File upload lintas-runtime: instanceof bisa beda kelas, jadi duck-type. */
function fdFile(fd: FormData, key: string): File | null {
  const v = fd.get(key);
  if (v && typeof v === "object" && typeof (v as File).arrayBuffer === "function")
    return v as File;
  return null;
}

export async function studentsAction(
  _prev: StudentsState | undefined,
  fd: FormData
): Promise<StudentsState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = fdStr(fd, "intent");
  const id = fdStr(fd, "id");

  try {
    if (intent === "create") {
      const photo = fdFile(fd, "photo");
      const s = await createStudent({
        name: fdStr(fd, "name"),
        dateOfBirth: fdStr(fd, "dateOfBirth"),
        class: fdStr(fd, "class"),
        parentId: fdStr(fd, "parentId"),
        photo,
      });
      revalidatePath("/admin/students");
      return { tag: intent, notice: `Murid ${s.name} berhasil ditambahkan.` };
    }

    if (intent === "update") {
      const s = await updateStudent(id, {
        name: fdStr(fd, "name"),
        dateOfBirth: fdStr(fd, "dateOfBirth"),
        class: fdStr(fd, "class"),
        parentId: fdStr(fd, "parentId"),
      });
      revalidatePath("/admin/students");
      revalidatePath(`/admin/students/${id}`);
      return { tag: intent, notice: `Data ${s.name} tersimpan.` };
    }

    if (intent === "delete") {
      await deleteStudent(id);
      revalidatePath("/admin/students");
      return { tag: intent, notice: "Murid berhasil dihapus." };
    }

    if (intent === "setPhoto") {
      const photo = fdFile(fd, "photo");
      if (!photo)
        return { tag: intent, error: "Pilih file foto terlebih dahulu." };
      await setStudentPhoto(id, photo);
      revalidatePath("/admin/students");
      revalidatePath(`/admin/students/${id}`);
      return { tag: intent, notice: "Foto murid diperbarui." };
    }

    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent,
      error: e instanceof Error ? e.message : "Gagal memproses permintaan.",
    };
  }
}
