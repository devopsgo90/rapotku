import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getChildReport } from "@/lib/portal-service";
import { StatusBadge } from "@/components/payments-client";

export const instant = false;

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export default async function ChildReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  const { id } = await params;
  const report = await getChildReport(session.user.id, id);
  if (!report) notFound(); // anak bukan milik akun ini / tidak ada

  const { student: s, grades, notes, payments } = report;

  return (
    <div className="space-y-6">
      <Link href="/parent" className="text-sm text-sky-600 hover:underline">
        ← Kembali
      </Link>

      {/* Profil & foto */}
      <div className="flex items-center gap-5 rounded-xl border border-slate-200 bg-white p-5">
        {s.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={s.photoUrl}
            alt={s.name}
            className="h-20 w-20 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl font-bold text-slate-400">
            {s.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <h1 className="text-xl font-bold text-slate-900">{s.name}</h1>
          <p className="text-sm text-slate-500">
            {s.class ? `Kelas ${s.class}` : "—"}
            {s.dateOfBirth &&
              ` · Lahir ${new Date(s.dateOfBirth).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}`}
          </p>
        </div>
      </div>

      {/* Nilai per periode */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Nilai per Periode
        </h2>
        {grades.length === 0 && (
          <p className="mt-2 text-sm text-slate-400">Belum ada nilai.</p>
        )}
        <div className="mt-3 space-y-3">
          {grades.map((g, i) => (
            <details key={g.period} open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg bg-slate-50 px-4 py-2.5 text-sm">
                <span className="font-semibold text-slate-800">
                  {g.period}
                </span>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                  rata-rata {g.avg}
                </span>
              </summary>
              <table className="mt-2 w-full text-sm">
                <tbody>
                  {g.items.map((it) => (
                    <tr
                      key={it.name}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="py-2 pl-4 text-slate-600">{it.name}</td>
                      <td className="py-2 pr-4 text-right font-semibold text-slate-900">
                        {it.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          ))}
        </div>
      </section>

      {/* Catatan perkembangan */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Catatan Perkembangan
        </h2>
        {notes.length === 0 && (
          <p className="mt-2 text-sm text-slate-400">
            Belum ada catatan dari pengajar.
          </p>
        )}
        <ul className="mt-3 space-y-3">
          {notes.map((n) => (
            <li key={n.period} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-500">{n.period}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                {n.content}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Pembayaran */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Status Pembayaran Les
        </h2>
        {payments.length === 0 && (
          <p className="mt-2 text-sm text-slate-400">Belum ada data pembayaran.</p>
        )}
        {payments.length > 0 && (
          <table className="mt-3 w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2">Periode</th>
                <th className="py-2">Status</th>
                <th className="py-2">Nominal</th>
                <th className="py-2">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr
                  key={p.period}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="py-2.5 text-slate-700">{p.period}</td>
                  <td className="py-2.5">
                    <StatusBadge p={p} />
                  </td>
                  <td className="py-2.5 text-slate-600">
                    {p.amount != null ? rupiah(p.amount) : "—"}
                  </td>
                  <td className="py-2.5 text-slate-500">{p.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
