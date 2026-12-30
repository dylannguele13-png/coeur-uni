const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

console.log("DATABASE_URL:", process.env.DATABASE_URL?.substring(0, 35) + "...");

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL + "&connection_limit=2",
    },
  },
});

async function test() {
  console.log("Connecting...");
  const count = await prisma.userAccount.count();
  console.log("✓ Nombre de comptes en base:", count);
  const admin = await prisma.userAccount.findUnique({
    where: { email: "samyneil4@gmail.com" },
    include: { profile: true },
  });
  console.log("✓ Compte admin trouvé:", admin?.email, "Role:", admin?.role, "Nom:", admin?.profile?.nom);
}

test()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
