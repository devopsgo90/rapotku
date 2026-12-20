import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getChildrenOverview } from "@/lib/portal-service";
import { StatusBadge } from "@/components/payments-client";
import { ChangePasswordCard } from "@/components/change-password-client";

export const instant = false;

export default async function ParentDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  const overview = await getChildrenOverview(session.user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Halo, {session.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pilih anak untuk melihat rapor, catatan perkembangan, dan pembayaran.
        </p>
      </div>

      {overview.length === 0 && (
        <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-500">
          Belum ada anak yang terhubung ke akun Anda. Hubungi pengajar les untuk
          menautkannya.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {overview.map(({ student: s, lastPeriod, lastAvg, lastNotePeriod, lastPayment }) => (
          <Link
            key={s.id}
            href={`/parent/children/${s.id}`}
            className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-sky-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-4">
              {s.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.photoUrl}
                  alt={s.name}
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xl font-bold text-slate-400">
                  {s.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 group-hover:text-sky-700">
                  {s.name}
                </p>
                <p className="text-xs text-slate-500">
                  {s.class ? `Kelas ${s.class}` : "Kelas belum diisi"}
                </p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                  Rapor
                </dt>
                <dd className="text-sm font-bold text-slate-800">
                  {lastAvg != null ? lastAvg : "—"}
                </dd>
                <dd className="text-[10px] text-slate-400">{lastPeriod ?? "-"}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                  Catatan
                </dt>
                <dd className="text-sm font-bold text-slate-800">
                  {lastNotePeriod ?? "—"}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                  Bayar
                </dt>
                <dd className="mt-0.5">
                  <StatusBadge
                    p={
                      lastPayment
                        ? {
                            status: lastPayment.status as
                              | "PAID"
                              | "UNPAID"
                              | "PARTIAL",
                            amount: null,
                            paidAt: null,
                            note: null,
                          }
                        : null
                    }
                  />
                </dd>
                <dd className="text-[10px] text-slate-400">
                  {lastPayment?.period ?? "-"}
                </dd>
              </div>
            </dl>
          </Link>
        ))}
      </div>

      <ChangePasswordCard />
    </div>
  );
}
