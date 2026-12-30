import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMobileAuthUser } from "@/lib/mobileAuth";

export async function GET(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
      const user = await prisma.userAccount.findUnique({
        where: { id: auth.id },
        include: {
          profile: true,
          consents: true,
        },
      });

      if (user) {
        return NextResponse.json({
          success: true,
          user: {
            id: user.id,
            email: user.email,
            telephone: user.telephone,
            role: user.role,
            status: user.status,
            profile: user.profile,
            consents: user.consents,
          },
        });
      }
    } catch (dbErr) {
      console.warn("Notice: Prisma unreachable in /api/v1/auth/me:", dbErr);
      if (auth.id === 1 && auth.role === "ADMIN") {
        return NextResponse.json({
          success: true,
          offlineFallback: true,
          user: {
            id: 1,
            email: "samyneil4@gmail.com",
            telephone: "+33 6 00 00 00 00",
            role: "ADMIN",
            status: "ACTIVE",
            profile: {
              id: 1,
              userId: 1,
              nom: "Neil",
              prenom: "Samy",
              age: 35,
              genre: "HOMME",
              profession: "Directeur de l'Agence",
              ville: "Paris",
              pays: "France",
              situationMatrimoniale: "Marié",
              bio: "Fondateur et Directeur de Cœurs Unis Agence Matrimoniale de Prestige.",
              photoPrincipale: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
              photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"],
              isVerified: true,
              isActive: true,
            },
            consents: [],
          },
        });
      }
      return NextResponse.json(
        { error: "Base de données temporairement indisponible" },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Erreur serveur", details: error?.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await req.json();
    const {
      nom,
      prenom,
      bio,
      profession,
      ville,
      pays,
      situationMatrimoniale,
      nombreEnfants,
      projetSentimental,
      photos,
      photoPrincipale,
      sexeRecherche,
    } = body;

    const updatedProfile = await prisma.memberProfile.upsert({
      where: { userId: auth.id },
      update: {
        nom,
        prenom,
        bio,
        profession,
        ville,
        pays,
        situationMatrimoniale,
        nombreEnfants: nombreEnfants ? String(nombreEnfants) : undefined,
        projetSentimental,
        photos: Array.isArray(photos) ? photos : undefined,
        photoPrincipale,
        sexeRecherche,
        lastActive: new Date(),
      },
      create: {
        userId: auth.id,
        nom: nom || "Membre",
        prenom: prenom || "Cœurs Unis",
        bio: bio || "",
        profession: profession || "",
        ville: ville || "",
        pays: pays || "",
        situationMatrimoniale: situationMatrimoniale || "Célibataire",
        nombreEnfants: nombreEnfants ? String(nombreEnfants) : "0",
        projetSentimental: projetSentimental || "",
        photos: Array.isArray(photos) ? photos : [],
        photoPrincipale: photoPrincipale || null,
        sexeRecherche: sexeRecherche || null,
      },
    });

    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Erreur mise à jour profil", details: error?.message },
      { status: 500 }
    );
  }
}
