import { prisma } from "@/lib/prisma";
import { getNote, listNotesForStudent } from "@/lib/notes-service";
import { NotesClient } from "@/components/notes-client";

export const instant = false;

export default async function DevelopmentNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string; period?: string }>;
}) {
  const { student = "", period = "" } = await searchParams;
  const p = /^\d{4}-\d{2}$/.test(period) ? period : "";

  const [students, current, history] = await Promise.all([
    prisma.student.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, class: true },
    }),
    student && p ? getNote(student, p) : Promise.resolve(null),
    student ? listNotesForStudent(student) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Catatan Perkembangan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tulis narasi perkembangan anak per bulan untuk orang tua.
        </p>
      </div>
      <NotesClient
        students={students}
        selectedStudent={student}
        selectedPeriod={p}
        current={current ? { period: current.period, content: current.content, updatedAt: current.updatedAt } : null}
        history={history.map((h) => ({ period: h.period, content: h.content, updatedAt: h.updatedAt }))}
      />
    </div>
  );
}
