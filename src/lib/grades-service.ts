import { prisma } from "@/lib/prisma";

export function normalizePeriod(v: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v))
    throw new Error("Periode harus berbentuk YYYY-MM (mis. 2026-12).");
  return v;
}

export type MatrixRow = { subjectId: string; name: string; score: number | null };

export async function getGradeMatrix(
  studentId: string,
  period: string
): Promise<MatrixRow[]> {
  const [subjects, grades] = await Promise.all([
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.grade.findMany({
      where: { studentId, period },
      select: { subjectId: true, score: true },
    }),
  ]);
  const map = new Map(grades.map((g) => [g.subjectId, g.score]));
  return subjects.map((s) => ({
    subjectId: s.id,
    name: s.name,
    score: map.get(s.id) ?? null,
  }));
}

export async function saveGrades(
  studentId: string,
  period: string,
  entries: { subjectId: string; raw: string }[]
) {
  normalizePeriod(period);
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("Murid tidak ditemukan.");

  const validIds = new Set(
    (await prisma.subject.findMany({ select: { id: true } })).map((s) => s.id)
  );

  const toSave: { subjectId: string; score: number }[] = [];
  const toClear: string[] = [];
  for (const e of entries) {
    if (!validIds.has(e.subjectId)) continue;
    const raw = e.raw.trim();
    if (raw === "") {
      toClear.push(e.subjectId);
      continue;
    }
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100)
      throw new Error(
        `Nilai "${raw}" tidak valid — harus angka bulat 0–100.`
      );
    toSave.push({ subjectId: e.subjectId, score: n });
  }

  for (const p of toSave) {
    await prisma.grade.upsert({
      where: {
        studentId_subjectId_period: { studentId, subjectId: p.subjectId, period },
      },
      create: { studentId, subjectId: p.subjectId, period, score: p.score },
      update: { score: p.score },
    });
  }
  if (toClear.length)
    await prisma.grade.deleteMany({
      where: { studentId, period, subjectId: { in: toClear } },
    });

  return { saved: toSave.length, cleared: toClear.length };
}

export async function getGradeSummary(studentId: string, period: string) {
  const grades = await prisma.grade.findMany({
    where: { studentId, period },
    include: { subject: { select: { name: true } } },
    orderBy: { subject: { name: "asc" } },
  });
  if (grades.length === 0) return null;
  const scores = grades.map((g) => g.score);
  const sum = scores.reduce((a, b) => a + b, 0);
  return {
    count: grades.length,
    avg: Math.round((sum / grades.length) * 10) / 10,
    min: Math.min(...scores),
    max: Math.max(...scores),
    items: grades.map((g) => ({ name: g.subject.name, score: g.score })),
  };
}

export async function listGradedPeriods(studentId: string): Promise<string[]> {
  const rows = await prisma.grade.findMany({
    where: { studentId },
    distinct: ["period"],
    select: { period: true },
    orderBy: { period: "desc" },
  });
  return rows.map((r) => r.period);
}
