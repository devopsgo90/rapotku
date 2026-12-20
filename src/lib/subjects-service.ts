import { prisma } from "@/lib/prisma";

export async function listSubjectsAdmin() {
  return prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { grades: true } } },
  });
}

async function ensureUniqueName(name: string, exceptId?: string) {
  const clash = await prisma.subject.findFirst({
    where: { name, ...(exceptId ? { id: { not: exceptId } } : {}) },
  });
  if (clash) throw new Error("Mata pelajaran dengan nama itu sudah ada.");
}

export async function createSubject(name: string) {
  const n = name.trim();
  if (!n) throw new Error("Nama mata pelajaran wajib diisi.");
  if (n.length > 60) throw new Error("Nama terlalu panjang (maks 60 karakter).");
  await ensureUniqueName(n);
  return prisma.subject.create({ data: { name: n } });
}

export async function updateSubject(id: string, name: string) {
  const n = name.trim();
  if (!n) throw new Error("Nama mata pelajaran wajib diisi.");
  const exists = await prisma.subject.findUnique({ where: { id } });
  if (!exists) throw new Error("Mata pelajaran tidak ditemukan.");
  await ensureUniqueName(n, id);
  return prisma.subject.update({ where: { id }, data: { name: n } });
}

export async function deleteSubject(id: string) {
  const s = await prisma.subject.findUnique({
    where: { id },
    include: { _count: { select: { grades: true } } },
  });
  if (!s) throw new Error("Mata pelajaran tidak ditemukan.");
  if (s._count.grades > 0)
    throw new Error(
      `${s.name} masih punya ${s._count.grades} nilai — hapus nilainya terlebih dahulu.`
    );
  await prisma.subject.delete({ where: { id } });
}
