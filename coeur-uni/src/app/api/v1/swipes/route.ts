import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMobileAuthUser } from "@/lib/mobileAuth";

export async function POST(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await req.json();
    const { targetUserId, type } = body; // type: "LIKE" | "PASS" | "SUPERLIKE"

    if (!targetUserId || !type) {
      return NextResponse.json(
        { error: "targetUserId et type sont requis" },
        { status: 400 }
      );
    }

    const senderId = auth.id;
    const targetId = Number(targetUserId);

    if (senderId === targetId) {
      return NextResponse.json(
        { error: "Impossible d'interagir avec son propre profil" },
        { status: 400 }
      );
    }

    // 1. Enregistrer ou mettre à jour l'action de swipe
    const swipe = await prisma.swipeAction.upsert({
      where: {
        senderId_targetId: { senderId, targetId },
      },
      update: { type, createdAt: new Date() },
      create: { senderId, targetId, type },
    });

    let isMatch = false;
    let matchData: any = null;

    // 2. Si le type est LIKE ou SUPERLIKE, vérifier la réciprocité
    if (type === "LIKE" || type === "SUPERLIKE") {
      const reciprocalSwipe = await prisma.swipeAction.findFirst({
        where: {
          senderId: targetId,
          targetId: senderId,
          type: { in: ["LIKE", "SUPERLIKE"] },
        },
      });

      if (reciprocalSwipe) {
        isMatch = true;

        // Création ordonnée de la correspondance
        const [u1, u2] = senderId < targetId ? [senderId, targetId] : [targetId, senderId];

        // Créer ou récupérer le match
        matchData = await prisma.match.upsert({
          where: {
            user1Id_user2Id: { user1Id: u1, user2Id: u2 },
          },
          update: { status: "ACTIVE" },
          create: {
            user1Id: u1,
            user2Id: u2,
            conversation: {
              create: {},
            },
          },
          include: {
            conversation: true,
            user1: { include: { profile: true } },
            user2: { include: { profile: true } },
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      swipe,
      isMatch,
      match: matchData,
    });
  } catch (error: any) {
    console.error("POST /api/v1/swipes error:", error);
    return NextResponse.json(
      { error: "Erreur enregistrement swipe", details: error?.message },
      { status: 500 }
    );
  }
}
