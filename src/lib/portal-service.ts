import { prisma } from "@/lib/prisma";

export type PeriodGrades = {
  period: string;
  items: { name: string; score: number }[];
  avg: number;
};

export async function gradesByPeriod(studentId: string): Promise<PeriodGrades[]> {
  const rows = await prisma.grade.findMany({
    where: { studentId },
    include: { subject: { select: { name: true } } },
    orderBy: [{ period: "desc" }, { subject: { name: "asc" } }],
  });
  const byPeriod = new Map<string, { name: string; score: number }[]>();
  for (const r of rows) {
    if (!byPeriod.has(r.period)) byPeriod.set(r.period, []);
    byPeriod.get(r.period)!.push({ name: r.subject.name, score: r.score });
  }
  return [...byPeriod.entries()].map(([period, items]) => ({
    period,
    items,
    avg:
      Math.round((items.reduce((a, i) => a + i.score, 0) / items.length) * 10) /
      10,
  }));
}

/** Semua query di bawah SELALU memfilter parentId — isolasi kepemilikan. */

export async function getOwnChildren(parentId: string) {
  return prisma.student.findMany({
    where: { parentId },
    orderBy: { name: "asc" },
  });
}

export async function getOwnChild(parentId: string, studentId: string) {
  return prisma.student.findFirst({ where: { id: studentId, parentId } });
}

/** Rekap nilai + catatan + pembayaran satu murid (dipakai halaman detail admin & portal orang tua). */
export async function getStudentRecords(studentId: string) {
  const [grades, notes, payments] = await Promise.all([
    gradesByPeriod(studentId),
    prisma.developmentNote.findMany({
      where: { studentId },
      orderBy: { period: "desc" },
    }),
    prisma.payment.findMany({
      where: { studentId },
      orderBy: { period: "desc" },
    }),
  ]);
  return {
    grades,
    notes,
    payments: payments.map((p) => ({
      period: p.period,
      status: p.status,
      amount: p.amount === null ? null : Number(p.amount),
      paidAt: p.paidAt,
      note: p.note,
    })),
  };
}

export async function getChildReport(parentId: string, studentId: string) {
  const student = await getOwnChild(parentId, studentId);
  if (!student) return null;
  const records = await getStudentRecords(studentId);
  return { student, ...records };
}

export async function getChildrenOverview(parentId: string) {
  const kids = await getOwnChildren(parentId);
  return Promise.all(
    kids.map(async (s) => {
      const [grades, lastNote, lastPayment] = await Promise.all([
        gradesByPeriod(s.id),
        prisma.developmentNote.findFirst({
          where: { studentId: s.id },
          orderBy: { period: "desc" },
          select: { period: true },
        }),
        prisma.payment.findFirst({
          where: { studentId: s.id },
          orderBy: { period: "desc" },
        }),
      ]);
      return {
        student: s,
        lastPeriod: grades[0]?.period ?? null,
        lastAvg: grades[0]?.avg ?? null,
        lastNotePeriod: lastNote?.period ?? null,
        lastPayment: lastPayment
          ? {
              period: lastPayment.period,
              status: lastPayment.status,
            }
          : null,
      };
    })
  );
}
