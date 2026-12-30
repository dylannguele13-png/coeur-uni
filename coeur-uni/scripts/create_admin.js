const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  const email = "samyneil4@gmail.com";
  const password = "bbEden1803";
  const passwordHash = hashPassword(password);

  console.log("Vérification ou création du compte admin:", email);

  const existing = await prisma.userAccount.findUnique({
    where: { email },
    include: { profile: true },
  });

  if (existing) {
    await prisma.userAccount.update({
      where: { id: existing.id },
      data: {
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
      },
    });
    console.log("✓ Compte admin existant mis à jour avec le nouveau mot de passe et rôle ADMIN.");
  } else {
    await prisma.userAccount.create({
      data: {
        email,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        profile: {
          create: {
            nom: "Neil",
            prenom: "Samy",
            genre: "HOMME",
            age: 35,
            ville: "Paris",
            pays: "France",
            profession: "Directeur de l'Agence",
            situationMatrimoniale: "Marié",
            bio: "Fondateur et Directeur de Cœurs Unis Agence Matrimoniale de Prestige.",
            photoPrincipale: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
            photos: [
              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"
            ],
            isVerified: true,
            isActive: true,
          },
        },
      },
    });
    console.log("✓ Nouveau compte admin créé avec succès avec rôle ADMIN.");
  }
}

main()
  .catch((e) => {
    console.error("Erreur:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
