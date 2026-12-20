import { prisma } from "@/lib/prisma";
import { listStudentsAdmin } from "@/lib/students-service";
import { StudentsAdminClient } from "@/components/students-admin-client";

export const instant = false;

export default async function StudentsPage() {
  const [students, parents] = await Promise.all([
    listStudentsAdmin(),
    prisma.user.findMany({
      where: { role: "USER" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Data Murid</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tambah murid, kelola foto, dan hubungkan dengan akun orang tua.
        </p>
      </div>
      <StudentsAdminClient students={students} parents={parents} />
    </div>
  );
}
