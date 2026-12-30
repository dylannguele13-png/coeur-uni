import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMobileAuthUser } from "@/lib/mobileAuth";

const FALLBACK_PROFILES = [
  {
    id: 101,
    userId: 101,
    nom: "Castaud",
    prenom: "Pierre",
    age: 52,
    genre: "HOMME",
    sexeRecherche: "FEMME",
    profession: "Chirurgien neurologue",
    ville: "Paris",
    pays: "France",
    situationMatrimoniale: "Divorcé avec une fille de 09 ans",
    nombreEnfants: "1",
    bio: "Médecin passionné, dévoué et attentionné. Je recherche une compagne sincère et élégante pour construire une vie à deux fondée sur le respect, la tendresse et la complicité.",
    photoPrincipale: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"],
    isVerified: true,
  },
  {
    id: 102,
    userId: 102,
    nom: "Amiens",
    prenom: "Jules",
    age: 49,
    genre: "HOMME",
    sexeRecherche: "FEMME",
    profession: "Avocat au barreau",
    ville: "Lyon",
    pays: "France",
    situationMatrimoniale: "Célibataire",
    nombreEnfants: "0",
    bio: "Homme de principes, cultivé et amateur de voyages. Désireux de fonder un foyer harmonieux et durable avec une femme vertueuse et bienveillante.",
    photoPrincipale: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80",
    photos: ["https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80"],
    isVerified: true,
  },
  {
    id: 103,
    userId: 103,
    nom: "Félix",
    prenom: "Duclair",
    age: 58,
    genre: "HOMME",
    sexeRecherche: "FEMME",
    profession: "PDG agence de construction",
    ville: "Liège",
    pays: "Belgique",
    situationMatrimoniale: "Célibataire avec 2 enfants",
    nombreEnfants: "2",
    bio: "Entrepreneur accompli et père aimant. En quête d'une belle âme pour partager les joies simples et les grands projets d'un avenir radieux.",
    photoPrincipale: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80",
    photos: ["https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80"],
    isVerified: true,
  },
  {
    id: 104,
    userId: 104,
    nom: "Antoine",
    prenom: "Clément",
    age: 52,
    genre: "HOMME",
    sexeRecherche: "FEMME",
    profession: "Ingénieur civil",
    ville: "Lyon",
    pays: "France",
    situationMatrimoniale: "Célibataire",
    nombreEnfants: "0",
    bio: "Calme, attentionné et fidèle. Je souhaite rencontrer une femme prête à s'investir dans une relation sérieuse et matrimoniale.",
    photoPrincipale: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80",
    photos: ["https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80"],
    isVerified: true,
  },
  {
    id: 105,
    userId: 105,
    nom: "Ekotto",
    prenom: "Sylvain",
    age: 52,
    genre: "HOMME",
    sexeRecherche: "FEMME",
    profession: "Responsable d'entreprises",
    ville: "Chicago",
    pays: "USA",
    situationMatrimoniale: "Célibataire avec une fille",
    nombreEnfants: "1",
    bio: "Établi aux États-Unis, je recherche une partenaire de vie sincère, dynamique et attachée aux valeurs familiales chrétiennes.",
    photoPrincipale: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80",
    photos: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80"],
    isVerified: true,
  },
];

export async function GET(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    let excludedUserIds: number[] = [];

    if (auth) {
      excludedUserIds.push(auth.id);
    }

    try {
      if (auth) {
        const existingSwipes = await prisma.swipeAction.findMany({
          where: { senderId: auth.id },
          select: { targetId: true },
        });
        excludedUserIds.push(...existingSwipes.map((s) => s.targetId));
      }

      const profiles = await prisma.memberProfile.findMany({
        where: {
          isActive: true,
          userId: { notIn: excludedUserIds.length > 0 ? excludedUserIds : undefined },
          user: { status: "ACTIVE" },
        },
        orderBy: { lastActive: "desc" },
        take: limit,
      });

      if (profiles.length > 0) {
        return NextResponse.json({
          success: true,
          count: profiles.length,
          profiles: profiles.map((p) => ({
            id: p.id,
            userId: p.userId,
            nom: p.nom,
            prenom: p.prenom,
            age: p.age,
            genre: p.genre,
            sexeRecherche: p.sexeRecherche,
            bio: p.bio,
            profession: p.profession,
            ville: p.ville,
            pays: p.pays,
            situationMatrimoniale: p.situationMatrimoniale,
            nombreEnfants: p.nombreEnfants,
            projetSentimental: p.projetSentimental,
            photoPrincipale: p.photoPrincipale,
            photos: p.photos,
            isVerified: p.isVerified,
          })),
        });
      }
    } catch (dbErr) {
      console.warn("Notice: Prisma unreachable in /api/v1/profiles, using fallback profiles:", dbErr);
    }

    // Fallback immédiat
    const filtered = FALLBACK_PROFILES.filter((p) => !excludedUserIds.includes(p.userId));
    return NextResponse.json({
      success: true,
      count: filtered.length,
      profiles: filtered,
    });
  } catch (error: any) {
    console.error("GET /api/v1/profiles error:", error);
    return NextResponse.json({
      success: true,
      count: FALLBACK_PROFILES.length,
      profiles: FALLBACK_PROFILES,
    });
  }
}
