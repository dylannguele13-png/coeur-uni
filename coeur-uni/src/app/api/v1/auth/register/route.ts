import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signMobileToken } from "@/lib/mobileAuth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      telephone,
      password,
      nom,
      prenom,
      genre,
      sexeRecherche,
      dateNaissance,
      age,
      photos,
      photoPrincipale,
      bio,
      profession,
      ville,
      pays,
      situationMatrimoniale,
      nombreEnfants,
      projetSentimental,
      registrationId,
    } = body;

    if ((!email && !telephone) || !password || !nom || !prenom) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre email ou téléphone, un mot de passe, ainsi que votre nom et prénom." },
        { status: 400 }
      );
    }

    // Vérifier si un compte existe déjà avec cet email ou téléphone
    const existing = await prisma.userAccount.findFirst({
      where: {
        OR: [
          email ? { email: email.trim().toLowerCase() } : {},
          telephone ? { telephone: telephone.trim() } : {},
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Un compte avec ces identifiants existe déjà." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);

    // Création transactionnelle du compte utilisateur et de son profil
    const user = await prisma.userAccount.create({
      data: {
        email: email ? email.trim().toLowerCase() : null,
        telephone: telephone ? telephone.trim() : null,
        passwordHash,
        registrationId: registrationId ? Number(registrationId) : null,
        profile: {
          create: {
            nom: nom.trim(),
            prenom: prenom.trim(),
            genre: genre || "NON_SPECIFIE",
            sexeRecherche: sexeRecherche || null,
            dateNaissance: dateNaissance || null,
            age: age ? Number(age) : null,
            photos: Array.isArray(photos) ? photos : [],
            photoPrincipale: photoPrincipale || (Array.isArray(photos) && photos[0]) || null,
            bio: bio || "",
            profession: profession || "",
            ville: ville || "",
            pays: pays || "",
            situationMatrimoniale: situationMatrimoniale || "Célibataire",
            nombreEnfants: nombreEnfants ? String(nombreEnfants) : "0",
            projetSentimental: projetSentimental || "Mariage et vie de couple épanouie",
            isActive: true,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    const token = await signMobileToken({
      id: user.id,
      role: user.role,
      status: user.status,
    });

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        status: user.status,
        profile: user.profile,
      },
    });
  } catch (error: any) {
    console.error("POST /api/v1/auth/register error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'inscription.", details: error?.message },
      { status: 500 }
    );
  }
}
