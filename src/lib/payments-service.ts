import { prisma } from "@/lib/prisma";
import { normalizePeriod } from "@/lib/notes-service";

export type PaymentStatus = "PAID" | "UNPAID" | "PARTIAL";

export type PaymentRow = {
  status: PaymentStatus;
  amount: number | null;
  paidAt: Date | null;
  note: string | null;
};

export async function listPaymentsForPeriod(period: string) {
  const [students, payments] = await Promise.all([
    prisma.student.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, class: true },
    }),
    prisma.payment.findMany({ where: { period } }),
  ]);
  const map = new Map(
    payments.map((p) => [
      p.studentId,
      {
        status: p.status as PaymentStatus,
        amount: p.amount === null ? null : Number(p.amount),
        paidAt: p.paidAt,
        note: p.note,
      } satisfies PaymentRow,
    ])
  );
  return students.map((s) => ({ student: s, payment: map.get(s.id) ?? null }));
}

export async function getPaymentRow(
  studentId: string,
  period: string
): Promise<PaymentRow | null> {
  const p = await prisma.payment.findUnique({
    where: { studentId_period: { studentId, period } },
  });
  if (!p) return null;
  return {
    status: p.status,
    amount: p.amount === null ? null : Number(p.amount),
    paidAt: p.paidAt,
    note: p.note,
  };
}

export async function listPaymentHistory(studentId: string) {
  const rows = await prisma.payment.findMany({
    where: { studentId },
    orderBy: { period: "desc" },
  });
  return rows.map((p) => ({
    period: p.period,
    status: p.status as PaymentStatus,
    amount: p.amount === null ? null : Number(p.amount),
    paidAt: p.paidAt,
    note: p.note,
  }));
}

function parseAmount(v: string): number | null {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0)
    throw new Error("Nominal harus angka positif.");
  if (n >= 1e10) throw new Error("Nominal terlalu besar.");
  return Math.round(n * 100) / 100;
}

function parseDate(v: string): Date | null {
  if (!v.trim()) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error("Tanggal bayar tidak valid.");
  return d;
}

export async function savePayment(
  studentId: string,
  period: string,
  input: { status: string; amount: string; paidAt: string; note: string }
) {
  normalizePeriod(period);
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("Murid tidak ditemukan.");

  const status = input.status as PaymentStatus;
  if (!["PAID", "UNPAID", "PARTIAL"].includes(status))
    throw new Error("Status pembayaran tidak dikenal.");

  let amount = parseAmount(input.amount);
  let paidAt = parseDate(input.paidAt);
  const note = input.note.trim() || null;
  if (note && note.length > 200) throw new Error("Catatan maks 200 karakter.");

  if (status === "UNPAID") {
    amount = null;
    paidAt = null;
  } else if (status === "PAID" && !paidAt) {
    paidAt = new Date(); // default: dianggap lunas hari ini
  }
  if (status === "PARTIAL" && amount === null)
    throw new Error("Status sebagian wajib mengisi nominal yang dibayar.");

  return prisma.payment.upsert({
    where: { studentId_period: { studentId, period } },
    create: { studentId, period, status, amount: amount ?? undefined, paidAt: paidAt ?? undefined, note: note ?? undefined },
    update: { status, amount, paidAt, note },
  });
}
