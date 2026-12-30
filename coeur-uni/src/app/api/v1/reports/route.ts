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
    const { reportedUserId, reason, details } = body;

    if (!reportedUserId || !reason) {
      return NextResponse.json(
        { error: "reportedUserId et reason sont requis" },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        reporterId: auth.id,
        reportedId: Number(reportedUserId),
        reason,
        details: details || "",
        status: "PENDING",
      },
    });

    // Enregistrer également un événement de sécurité
    await prisma.securityEvent.create({
      data: {
        userId: Number(reportedUserId),
        eventType: "USER_REPORTED",
        severity: "MEDIUM",
        details: {
          reporterId: auth.id,
          reason,
          reportId: report.id,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Signalement enregistré avec succès. Notre équipe de modération traitera votre demande sous 24h.",
      reportId: report.id,
    });
  } catch (error: any) {
    console.error("POST /api/v1/reports error:", error);
    return NextResponse.json(
      { error: "Erreur enregistrement signalement", details: error?.message },
      { status: 500 }
    );
  }
}
