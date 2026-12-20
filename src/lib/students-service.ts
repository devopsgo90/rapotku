import { prisma } from "@/lib/prisma";
import { removeStudentPhoto, saveStudentPhoto } from "@/lib/storage";

function parseBirth(v: string | undefined): Date | null {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error("Tanggal lahir tidak valid.");
  return d;
}

async function assertParent(parentId?: string | null) {
  if (!parentId) return;
  const p = await prisma.user.findFirst({
    where: { id: parentId, role: "USER" },
  });
  if (!p) throw new Error("Akun orang tua tidak ditemukan (harus role USER).");
}

export async function listStudentsAdmin() {
  return prisma.student.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      parent: { select: { id: true, name: true, email: true } },
      _count: { select: { grades: true } },
    },
  });
}

export async function getStudentAdmin(id: string) {
  return prisma.student.findUnique({
    where: { id },
    include: { parent: { select: { id: true, name: true, email: true } } },
  });
}

export async function createStudent(input: {
  name: string;
  dateOfBirth?: string;
  class?: string;
  parentId?: string;
  photo?: File | null;
}) {
  const name = input.name.trim();
  if (!name) throw new Error("Nama murid wajib diisi.");
  if (name.length > 100) throw new Error("Nama terlalu panjang (maks 100).");
  await assertParent(input.parentId);

  const s = await prisma.student.create({
    data: {
      name,
      dateOfBirth: parseBirth(input.dateOfBirth),
      class: input.class?.trim() || null,
      parentId: input.parentId || null,
    },
  });

  if (input.photo) {
    const url = await saveStudentPhoto(s.id, input.photo);
    await prisma.student.update({ where: { id: s.id }, data: { photoUrl: url } });
  }
  return s;
}

export async function updateStudent(
  id: string,
  input: {
    name: string;
    dateOfBirth?: string;
    class?: string;
    parentId?: string;
  }
) {
  const exists = await prisma.student.findUnique({ where: { id } });
  if (!exists) throw new Error("Murid tidak ditemukan.");
  const name = input.name.trim();
  if (!name) throw new Error("Nama murid wajib diisi.");
  await assertParent(input.parentId);

  return prisma.student.update({
    where: { id },
    data: {
      name,
      dateOfBirth: parseBirth(input.dateOfBirth),
      class: input.class?.trim() || null,
      parentId: input.parentId || null,
    },
  });
}

export async function deleteStudent(id: string) {
  const s = await prisma.student.findUnique({ where: { id } });
  if (!s) throw new Error("Murid tidak ditemukan.");
  await prisma.student.delete({ where: { id } });
  await removeStudentPhoto(s.photoUrl);
}

export async function setStudentPhoto(id: string, file: File) {
  const s = await prisma.student.findUnique({ where: { id } });
  if (!s) throw new Error("Murid tidak ditemukan.");
  const url = await saveStudentPhoto(id, file);
  await prisma.student.update({ where: { id }, data: { photoUrl: url } });
  await removeStudentPhoto(s.photoUrl);
  return url;
}
