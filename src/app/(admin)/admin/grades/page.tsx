import { prisma } from "@/lib/prisma";
import {
  getGradeMatrix,
  getGradeSummary,
  listGradedPeriods,
} from "@/lib/grades-service";
import { GradesClient } from "@/components/grades-client";

export const instant = false;

export default async function GradesPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string; period?: string }>;
}) {
  const { student = "", period = "" } = await searchParams;
  const p = /^\d{4}-\d{2}$/.test(period) ? period : "";

  const [students, matrix, summary, gradedPeriods] = await Promise.all([
    prisma.student.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, class: true },
    }),
    student && p ? getGradeMatrix(student, p) : Promise.resolve([]),
    student && p ? getGradeSummary(student, p) : Promise.resolve(null),
    student ? listGradedPeriods(student) : Promise.resolve<string[]>([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Input Nilai</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pilih murid dan bulan, lalu isi nilai per mata pelajaran (0–100).
        </p>
      </div>
      <GradesClient
        students={students}
        selectedStudent={student}
        selectedPeriod={p}
        matrix={matrix}
        summary={summary}
        gradedPeriods={gradedPeriods}
      />
    </div>
  );
}
