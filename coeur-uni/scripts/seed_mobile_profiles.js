const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

const SEED_PROFILES = [
  {
    nom: "Castaud",
    prenom: "Pierre",
    email: "pierre.castaud@coeur-uni.org",
    genre: "HOMME",
    sexeRecherche: "FEMME",
    age: 52,
    ville: "Paris",
    pays: "France",
    profession: "Chirurgien neurologue",
    situationMatrimoniale: "Divorcé avec une fille de 09 ans",
    nombreEnfants: "1",
    bio: "Médecin passionné, dévoué et attentionné. Je recherche une compagne sincère et élégante pour construire une vie à deux fondée sur le respect, la tendresse et la complicité.",
    photoPrincipale: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    photos: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80"
    ]
  },
  {
    nom: "Amiens",
    prenom: "Jules",
    email: "jules.amiens@coeur-uni.org",
    genre: "HOMME",
    sexeRecherche: "FEMME",
    age: 49,
    ville: "Lyon",
    pays: "France",
    profession: "Avocat au barreau",
    situationMatrimoniale: "Célibataire",
    nombreEnfants: "0",
    bio: "Homme de principes, cultivé et amateur de voyages. Désireux de fonder un foyer harmonieux et durable avec une femme vertueuse et bienveillante.",
    photoPrincipale: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80",
    photos: [
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80"
    ]
  },
  {
    nom: "Félix",
    prenom: "Duclair",
    email: "duclair.felix@coeur-uni.org",
    genre: "HOMME",
    sexeRecherche: "FEMME",
    age: 58,
    ville: "Liège",
    pays: "Belgique",
    profession: "PDG agence de construction",
    situationMatrimoniale: "Célibataire avec 2 enfants",
    nombreEnfants: "2",
    bio: "Entrepreneur accompli et père aimant. En quête d'une belle âme pour partager les joies simples et les grands projets d'un avenir radieux.",
    photoPrincipale: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80",
    photos: [
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80"
    ]
  },
  {
    nom: "Antoine",
    prenom: "Clément",
    email: "clement.antoine@coeur-uni.org",
    genre: "HOMME",
    sexeRecherche: "FEMME",
    age: 52,
    ville: "Lyon",
    pays: "France",
    profession: "Ingénieur civil",
    situationMatrimoniale: "Célibataire",
    nombreEnfants: "0",
    bio: "Calme, attentionné et fidèle. Je souhaite rencontrer une femme prête à s'investir dans une relation sérieuse et matrimoniale.",
    photoPrincipale: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80",
    photos: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80"
    ]
  },
  {
    nom: "Ekotto",
    prenom: "Sylvain",
    email: "sylvain.ekotto@coeur-uni.org",
    genre: "HOMME",
    sexeRecherche: "FEMME",
    age: 52,
    ville: "Chicago",
    pays: "USA",
    profession: "Responsable d'entreprises",
    situationMatrimoniale: "Célibataire avec une fille",
    nombreEnfants: "1",
    bio: "Établi aux États-Unis, je recherche une partenaire de vie sincère, dynamique et attachée aux valeurs familiales chrétiennes.",
    photoPrincipale: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80",
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80"
    ]
  }
];

async function seed() {
  console.log("Seeding profiles...");
  for (const item of SEED_PROFILES) {
    const existing = await prisma.userAccount.findUnique({
      where: { email: item.email }
    });

    if (!existing) {
      const passwordHash = hashPassword("CoeurUni2026!");
      await prisma.userAccount.create({
        data: {
          email: item.email,
          passwordHash,
          role: "MEMBER",
          status: "ACTIVE",
          profile: {
            create: {
              nom: item.nom,
              prenom: item.prenom,
              genre: item.genre,
              sexeRecherche: item.sexeRecherche,
              age: item.age,
              ville: item.ville,
              pays: item.pays,
              profession: item.profession,
              situationMatrimoniale: item.situationMatrimoniale,
              nombreEnfants: item.nombreEnfants,
              bio: item.bio,
              photoPrincipale: item.photoPrincipale,
              photos: item.photos,
              isVerified: true,
              isActive: true,
            }
          }
        }
      });
      console.log(`+ Profil créé: ${item.prenom} ${item.nom}`);
    } else {
      console.log(`= Profil existant: ${item.prenom} ${item.nom}`);
    }
  }
  console.log("Seeding completed successfully.");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
