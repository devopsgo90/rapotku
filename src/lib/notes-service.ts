import { prisma } from "@/lib/prisma";

export function normalizePeriod(v: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v))
    throw new Error("Periode harus berbentuk YYYY-MM (mis. 2026-12).");
  return v;
}

export async function listNotesForStudent(studentId: string, period?: string) {
  return prisma.developmentNote.findMany({
    where: { studentId, ...(period ? { period } : {}) },
    orderBy: { period: "desc" },
  });
}

export async function getNote(studentId: string, period: string) {
  return prisma.developmentNote.findUnique({
    where: { studentId_period: { studentId, period } },
  });
}

export async function saveNote(
  studentId: string,
  period: string,
  content: string
) {
  normalizePeriod(period);
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("Murid tidak ditemukan.");
  const text = content.trim();
  if (!text) throw new Error("Isi catatan tidak boleh kosong.");
  if (text.length > 2000)
    throw new Error("Catatan terlalu panjang (maks 2000 karakter).");

  return prisma.developmentNote.upsert({
    where: { studentId_period: { studentId, period } },
    create: { studentId, period, content: text },
    update: { content: text },
  });
}

export async function deleteNote(studentId: string, period: string) {
  normalizePeriod(period);
  await prisma.developmentNote.deleteMany({ where: { studentId, period } });
}
