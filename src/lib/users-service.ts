import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  createdAt: Date;
  children: { id: string; name: string }[];
};

export async function listUsersWithChildren(): Promise<UserRow[]> {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { children: { select: { id: true, name: true } } },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    children: u.children,
  }));
}

export function generateTempPassword(len = 10): string {
  return crypto.randomBytes(12).toString("base64url").slice(0, len);
}

export async function createUser(input: {
  name: string;
  email: string;
  plain: string;
  studentIds?: string[];
}) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name || !email) throw new Error("Nama dan email wajib diisi.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    throw new Error("Format email tidak valid.");
  if (input.plain.length < 6)
    throw new Error("Kata sandi awal minimal 6 karakter.");

  const password = await bcrypt.hash(input.plain, 10);
  try {
    const u = await prisma.user.create({
      data: { name, email, password, role: "USER" },
    });
    if (input.studentIds?.length) {
      await prisma.student.updateMany({
        where: { id: { in: input.studentIds } },
        data: { parentId: u.id },
      });
    }
    return u;
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    )
      throw new Error("Email sudah terdaftar.");
    throw e;
  }
}

export async function deleteUser(id: string) {
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) throw new Error("User tidak ditemukan.");
  if (u.role === "ADMIN") throw new Error("Akun admin tidak bisa dihapus.");
  await prisma.user.delete({ where: { id } });
}

/** Reset sandi: menghasilkan sandi sementara acak, mengembalikan nilai polos SATU kali. */
export async function resetUserPassword(id: string): Promise<string> {
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) throw new Error("User tidak ditemukan.");
  const plain = generateTempPassword();
  const password = await bcrypt.hash(plain, 10);
  await prisma.user.update({ where: { id }, data: { password } });
  return plain;
}

/** Ganti password oleh user yang bersangkutan (diverifikasi dengan password lama). */
export async function changeOwnPassword(
  userId: string,
  current: string,
  next: string
) {
  if (!current) throw new Error("Password lama wajib diisi.");
  if (next.length < 6) throw new Error("Password baru minimal 6 karakter.");
  if (next.length > 100) throw new Error("Password baru terlalu panjang (maks 100).");
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) throw new Error("User tidak ditemukan.");
  if (!(await bcrypt.compare(current, u.password)))
    throw new Error("Password lama salah.");
  if (await bcrypt.compare(next, u.password))
    throw new Error("Password baru sama dengan password lama.");
  const password = await bcrypt.hash(next, 10);
  await prisma.user.update({ where: { id: userId }, data: { password } });
}
