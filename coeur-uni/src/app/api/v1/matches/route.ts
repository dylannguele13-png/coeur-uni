import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMobileAuthUser } from "@/lib/mobileAuth";

export async function GET(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = auth.id;

    try {
      // Récupérer tous les matches où l'utilisateur est soit user1 soit user2
      const matches = await prisma.match.findMany({
        where: {
          OR: [{ user1Id: userId }, { user2Id: userId }],
          status: "ACTIVE",
        },
        include: {
          user1: { include: { profile: true } },
          user2: { include: { profile: true } },
          conversation: {
            include: {
              messages: {
                orderBy: { createdAt: "desc" },
                take: 1,
              },
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      });

      // Formater la réponse pour la vue mobile
      const formatted = matches.map((m) => {
        const isUser1 = m.user1Id === userId;
        const partner = isUser1 ? m.user2 : m.user1;
        const lastMessage = m.conversation?.messages[0] || null;

        return {
          matchId: m.id,
          conversationId: m.conversation?.id,
          matchedAt: m.createdAt,
          partner: {
            userId: partner.id,
            nom: partner.profile?.nom || "Membre",
            prenom: partner.profile?.prenom || "Cœur Uni",
            photoPrincipale: partner.profile?.photoPrincipale || null,
            age: partner.profile?.age,
            ville: partner.profile?.ville,
            pays: partner.profile?.pays,
            profession: partner.profile?.profession,
          },
          lastMessage: lastMessage
            ? {
                id: lastMessage.id,
                content: lastMessage.content,
                isRead: lastMessage.isRead,
                senderId: lastMessage.senderId,
                createdAt: lastMessage.createdAt,
              }
            : null,
        };
      });

      return NextResponse.json({ success: true, matches: formatted });
    } catch (dbErr) {
      console.warn("Notice: Prisma unreachable in /api/v1/matches, returning empty match list fallback:", dbErr);
      return NextResponse.json({ success: true, matches: [] });
    }
  } catch (error: any) {
    console.error("GET /api/v1/matches error:", error);
    return NextResponse.json({ success: true, matches: [] });
  }
}
