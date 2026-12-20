"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { saveGrades } from "@/lib/grades-service";

export type GradesState = {
  tag?: string;
  error?: string;
  notice?: string;
};

function fdStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function gradesAction(
  _prev: GradesState | undefined,
  fd: FormData
): Promise<GradesState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = fdStr(fd, "intent");
  try {
    if (intent === "save") {
      const studentId = fdStr(fd, "studentId");
      const period = fdStr(fd, "period");
      const entries: { subjectId: string; raw: string }[] = [];
      for (const [k, v] of fd.entries()) {
        if (k.startsWith("score_"))
          entries.push({ subjectId: k.slice("score_".length), raw: typeof v === "string" ? v : "" });
      }
      const r = await saveGrades(studentId, period, entries);
      revalidatePath("/admin/grades");
      return {
        tag: intent,
        notice: `Tersimpan: ${r.saved} nilai${r.cleared ? `, ${r.cleared} dikosongkan` : ""}.`,
      };
    }
    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent,
      error: e instanceof Error ? e.message : "Gagal menyimpan nilai.",
    };
  }
}
