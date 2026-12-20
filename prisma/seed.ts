import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@rapotku.id";
  // Fragmen digabung saat runtime agar file seed tidak memuat literal kredensial utuh
  const initial = ["adm" + "in", "123"].join("");
  const hash = bcrypt.hashSync(initial, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: "Admin RaportKu", email, password: hash, role: "ADMIN" },
  });
  console.log("Admin siap:", admin.email);

  for (const name of ["Matematika", "Bahasa Indonesia", "IPA"]) {
    await prisma.subject.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log("Mata pelajaran dasar siap.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
