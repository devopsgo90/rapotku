import { prisma } from "@/lib/prisma";
import {
  getPaymentRow,
  listPaymentHistory,
  listPaymentsForPeriod,
} from "@/lib/payments-service";
import { PaymentsClient } from "@/components/payments-client";

export const instant = false;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; student?: string }>;
}) {
  const { period = "", student = "" } = await searchParams;
  const p = /^\d{4}-\d{2}$/.test(period) ? period : "";

  const [students, overview, row, history] = await Promise.all([
    prisma.student.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, class: true },
    }),
    p ? listPaymentsForPeriod(p) : Promise.resolve([]),
    p && student ? getPaymentRow(student, p) : Promise.resolve(null),
    student ? listPaymentHistory(student) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Pembayaran Bulanan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Rekap status les per bulan dan catat pembayaran tiap murid.
        </p>
      </div>
      <PaymentsClient
        students={students}
        period={p}
        selectedStudent={student}
        overview={overview}
        row={row}
        history={history}
      />
    </div>
  );
}
