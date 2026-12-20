import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ChangePasswordCard } from "@/components/change-password-client";

export const instant = false;

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const period = new Date().toISOString().slice(0, 7); // "YYYY-MM" UTC — cukup utk ringkasan

  const [nStudents, nParents, nSubjects, unpaid, notesThisMonth] =
    await Promise.all([
      prisma.student.count(),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.subject.count(),
      prisma.payment.count({ where: { status: { not: "PAID" } } }),
      prisma.developmentNote.count({ where: { period } }),
    ]);

  const stats = [
    { label: "Murid", value: nStudents, href: "/admin/students" },
    { label: "Akun orang tua", value: nParents, href: "/admin/users" },
    { label: "Mata pelajaran", value: nSubjects, href: "/admin/subjects" },
    { label: `Belum lunas (semua periode)`, value: unpaid, href: "/admin/payments" },
    { label: `Catatan dibuat (${period})`, value: notesThisMonth, href: "/admin/development-notes" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Selamat datang, {session.user.name}. Ini kondisi les saat ini.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-sky-300 hover:shadow-sm"
          >
            <p className="text-3xl font-black text-slate-900">{s.value}</p>
            <p className="mt-1 text-xs text-slate-500">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Alur kerja bulanan
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
          <li>
            Input nilai bulan ini di{" "}
            <Link href="/admin/grades" className="text-sky-600 underline">
              Nilai
            </Link>
          </li>
          <li>
            Tulis catatan tiap anak di{" "}
            <Link href="/admin/development-notes" className="text-sky-600 underline">
              Catatan Perkembangan
            </Link>
          </li>
          <li>
            Update pembayaran di{" "}
            <Link href="/admin/payments" className="text-sky-600 underline">
              Pembayaran
            </Link>
          </li>
        </ol>
      </div>

      <ChangePasswordCard />
    </div>
  );
}
