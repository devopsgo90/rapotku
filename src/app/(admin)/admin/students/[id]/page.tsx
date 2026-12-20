import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getStudentAdmin } from "@/lib/students-service";
import { getStudentRecords } from "@/lib/portal-service";
import { StudentDetailClient } from "@/components/student-detail-client";
import { StudentRecords } from "@/components/student-records";

export const instant = false;

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [student, parents, records] = await Promise.all([
    getStudentAdmin(id),
    prisma.user.findMany({
      where: { role: "USER" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
    getStudentRecords(id),
  ]);
  if (!student) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/students"
          className="text-sm text-sky-600 hover:underline"
        >
          ← Kembali ke daftar murid
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {student.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {student.class ? `Kelas ${student.class}` : "Tanpa kelas"} ·{" "}
          {student.parent ? `Orang tua: ${student.parent.name}` : "Belum terhubung orang tua"}
        </p>
      </div>
      <StudentDetailClient
        student={{
          id: student.id,
          name: student.name,
          class: student.class,
          dateOfBirth: student.dateOfBirth,
          parentId: student.parentId,
          photoUrl: student.photoUrl,
        }}
        parents={parents}
      />
      <StudentRecords studentId={student.id} records={records} />
    </div>
  );
}
