import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { getChildReport } from "@/lib/portal-service";

/**
 * Endpoint read-only portal orang tua (T9.1).
 * Data SELALU difilter ke anak milik akun yang login.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  if (session.user.role !== "USER")
    return NextResponse.json(
      { error: "Endpoint khusus akun orang tua." },
      { status: 403 }
    );

  const { id } = await params;
  const report = await getChildReport(session.user.id, id);
  if (!report)
    return NextResponse.json({ error: "Anak tidak ditemukan." }, { status: 404 });

  return NextResponse.json({
    student: {
      id: report.student.id,
      name: report.student.name,
      class: report.student.class,
      dateOfBirth: report.student.dateOfBirth?.toISOString() ?? null,
      photoUrl: report.student.photoUrl,
    },
    grades: report.grades,
    notes: report.notes.map((n) => ({
      period: n.period,
      content: n.content,
      updatedAt: n.updatedAt.toISOString(),
    })),
    payments: report.payments,
  });
}
