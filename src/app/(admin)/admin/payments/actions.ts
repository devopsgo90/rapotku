"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { savePayment } from "@/lib/payments-service";

export type PaymentsState = {
  tag?: string;
  error?: string;
  notice?: string;
};

function fdStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function paymentsAction(
  _prev: PaymentsState | undefined,
  fd: FormData
): Promise<PaymentsState> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN")
    return { error: "Aksi tidak diizinkan." };

  const intent = fdStr(fd, "intent");
  try {
    if (intent === "save") {
      await savePayment(fdStr(fd, "studentId"), fdStr(fd, "period"), {
        status: fdStr(fd, "status"),
        amount: fdStr(fd, "amount"),
        paidAt: fdStr(fd, "paidAt"),
        note: fdStr(fd, "note"),
      });
      revalidatePath("/admin/payments");
      return { tag: intent, notice: "Status pembayaran tersimpan." };
    }
    return { error: "Aksi tidak dikenal." };
  } catch (e) {
    return {
      tag: intent,
      error: e instanceof Error ? e.message : "Gagal menyimpan.",
    };
  }
}
