import Link from "next/link";
import type { getStudentRecords } from "@/lib/portal-service";
import { StatusBadge } from "@/components/payments-client";

type Records = Awaited<ReturnType<typeof getStudentRecords>>;

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

const periodLabel = (p: string) => {
  const [y, m] = p.split("-").map(Number);
  const names = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return m >= 1 && m <= 12 ? `${names[m - 1]} ${y}` : p;
};

function SectionHeader({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <Link
        href={href}
        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

export function StudentRecords({
  studentId,
  records,
}: {
  studentId: string;
  records: Records;
}) {
  const { grades, notes, payments } = records;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Nilai */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <SectionHeader
          title="Nilai"
          href={`/admin/grades?student=${studentId}${grades[0] ? `&period=${grades[0].period}` : ""}`}
          linkLabel="Kelola Nilai"
        />
        {grades.length === 0 && (
          <p className="mt-3 text-sm text-slate-400">Belum ada nilai.</p>
        )}
        <div className="mt-3 space-y-3">
          {grades.map((g, i) => (
            <details key={g.period} open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="font-semibold text-slate-800">
                  {periodLabel(g.period)}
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
                      <td className="py-1.5 pl-3 text-slate-600">{it.name}</td>
                      <td className="py-1.5 pr-3 text-right font-semibold text-slate-900">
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
        <SectionHeader
          title="Catatan Perkembangan"
          href={`/admin/development-notes?student=${studentId}${notes[0] ? `&period=${notes[0].period}` : ""}`}
          linkLabel="Kelola Catatan"
        />
        {notes.length === 0 && (
          <p className="mt-3 text-sm text-slate-400">Belum ada catatan.</p>
        )}
        <ul className="mt-3 space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-500">
                {periodLabel(n.period)}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                {n.content}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Pembayaran */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <SectionHeader
          title="Pembayaran"
          href={`/admin/payments?student=${studentId}`}
          linkLabel="Kelola Pembayaran"
        />
        {payments.length === 0 && (
          <p className="mt-3 text-sm text-slate-400">
            Belum ada data pembayaran.
          </p>
        )}
        {payments.length > 0 && (
          <table className="mt-3 w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2">Periode</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr
                  key={p.period}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="py-2.5 text-slate-700">
                    {periodLabel(p.period)}
                  </td>
                  <td className="py-2.5">
                    <StatusBadge p={p} />
                  </td>
                  <td className="py-2.5 text-right text-slate-600">
                    {p.amount != null ? rupiah(p.amount) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
