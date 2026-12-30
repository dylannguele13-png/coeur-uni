import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMobileAuthUser } from "@/lib/mobileAuth";

export async function GET(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json(
        { error: "conversationId est requis" },
        { status: 400 }
      );
    }

    const convId = parseInt(conversationId, 10);

    // Vérifier que l'utilisateur participe bien au match de cette conversation
    const conversation = await prisma.conversation.findUnique({
      where: { id: convId },
      include: {
        match: true,
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation introuvable" },
        { status: 404 }
      );
    }

    if (
      conversation.match.user1Id !== auth.id &&
      conversation.match.user2Id !== auth.id
    ) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: convId },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    // Marquer les messages reçus non lus comme lus
    await prisma.message.updateMany({
      where: {
        conversationId: convId,
        senderId: { not: auth.id },
        isRead: false,
      },
      data: { isRead: true, readAt: new Date() },
    });

    return NextResponse.json({ success: true, messages });
  } catch (error: any) {
    console.error("GET /api/v1/messages error:", error);
    return NextResponse.json(
      { error: "Erreur récupération messages", details: error?.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getMobileAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, content } = body;

    if (!conversationId || !content || !content.trim()) {
      return NextResponse.json(
        { error: "conversationId et message valide sont requis" },
        { status: 400 }
      );
    }

    const convId = parseInt(conversationId, 10);

    const conversation = await prisma.conversation.findUnique({
      where: { id: convId },
      include: { match: true },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation introuvable" },
        { status: 404 }
      );
    }

    if (
      conversation.match.user1Id !== auth.id &&
      conversation.match.user2Id !== auth.id
    ) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const message = await prisma.message.create({
      data: {
        conversationId: convId,
        senderId: auth.id,
        content: content.trim(),
      },
    });

    // Mettre à jour l'horodatage de la conversation et du match
    await prisma.conversation.update({
      where: { id: convId },
      data: { lastMessageAt: new Date() },
    });

    await prisma.match.update({
      where: { id: conversation.matchId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ success: true, message });
  } catch (error: any) {
    console.error("POST /api/v1/messages error:", error);
    return NextResponse.json(
      { error: "Erreur envoi message", details: error?.message },
      { status: 500 }
    );
  }
}
