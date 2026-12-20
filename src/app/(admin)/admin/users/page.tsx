import { prisma } from "@/lib/prisma";
import { listUsersWithChildren } from "@/lib/users-service";
import { UsersClient } from "@/components/users-client";

export const instant = false;

export default async function UsersPage() {
  const [users, students] = await Promise.all([
    listUsersWithChildren(),
    prisma.student.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const usersSerialized = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          User Orang Tua
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tambah akun untuk orang tua murid, reset sandi, atau hapus akses.
        </p>
      </div>
      <UsersClient users={usersSerialized} students={students} />
    </div>
  );
}
