const { PrismaClient, Role } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai proses seeding...");

  // user admin
  const adminPassword = await bcrypt.hash("password123", 10);
  const adminUser = await prisma.user.upsert({
    where: { email: "ray24.works@gmail.com" },
    update: {},
    create: {
      email: "ray24.works@gmail.com",
      name: "",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`User Admin dibuat/diperbarui: ${adminUser.email}`);

  // user biasa
  const userPassword = await bcrypt.hash("password123", 10);
  const regularUser = await prisma.user.upsert({
    where: { email: "raynaldkalee25@gmail.com" },
    update: {},
    create: {
      email: "raynaldkalee25@gmail.com",
      name: "Regular User",
      password: userPassword,
      role: Role.USER,
    },
  });
  console.log(`User Biasa dibuat/diperbarui: ${regularUser.email}`);

  console.log("Proses seeding selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
