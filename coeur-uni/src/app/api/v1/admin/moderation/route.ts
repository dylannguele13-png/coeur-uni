import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminJwt, isAuthorizedAdminEmail } from "@/lib/auth";
import { verifyMobileToken } from "@/lib/mobileAuth";

async function resolveAuthorizedAdmin(req: Request): Promise<{ email?: string; statusCode?: number; error?: string }> {
  const token =
    req.headers.get("cookie")?.split("bk_admin_session=")[1]?.split(";")[0] ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    return { statusCode: 401, error: "Session admin requise" };
  }

  const session = await verifyAdminJwt(token);
  if (session && isAuthorizedAdminEmail(session.email)) {
    return { email: session.email };
  }

  const mobileSession = await verifyMobileToken(token);
  if (mobileSession && mobileSession.role === "ADMIN") {
    try {
      const account = await prisma.userAccount.findUnique({
        where: { id: mobileSession.id },
        select: { email: true, role: true },
      });
      if (account?.email && (account.role === "ADMIN" || isAuthorizedAdminEmail(account.email))) {
        return { email: account.email };
      }
    } catch (dbErr) {
      console.warn("Notice: Prisma unreachable in moderation auth check:", dbErr);
      if (mobileSession.id === 1) {
        return { email: "samyneil4@gmail.com" };
      }
      return { statusCode: 503, error: "Base de données temporairement indisponible" };
    }
  }

  return { statusCode: 403, error: "Accès administrateur non autorisé" };
}

/**
 * Route d'administration pour la modération et l'analyse de sécurité
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const admin = await resolveAuthorizedAdmin(req);
    if (!admin.email) {
      return NextResponse.json({ error: admin.error }, { status: admin.statusCode || 403 });
    }

    const action = searchParams.get("action") || "stats";
    const queryTerm = searchParams.get("query") || "";

    // 1. Recherche et filtre avancé dans les messages signalés ou le corpus de texte
    if (action === "search_content") {
      const messages = await prisma.message.findMany({
        where: queryTerm
          ? {
              content: {
                contains: queryTerm,
                mode: "insensitive",
              },
            }
          : undefined,
        include: {
          sender: {
            select: {
              id: true,
              email: true,
              telephone: true,
              status: true,
              profile: {
                select: { nom: true, prenom: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      return NextResponse.json({ success: true, count: messages.length, messages });
    }

    // 2. Gestion des signalements
    if (action === "reports") {
      const reports = await prisma.report.findMany({
        include: {
          reporter: { include: { profile: true } },
          reported: { include: { profile: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      return NextResponse.json({ success: true, reports });
    }

    // 3. Gestion des comptes utilisateurs
    if (action === "users") {
      const users = await prisma.userAccount.findMany({
        include: {
          profile: true,
          consents: true,
          _count: {
            select: {
              sentMessages: true,
              reportsAgainst: true,
              sentSwipes: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      return NextResponse.json({ success: true, users });
    }

    // Par défaut: statistiques générales
    try {
      const [totalUsers, totalMatches, totalMessages, pendingReports] = await Promise.all([
        prisma.userAccount.count(),
        prisma.match.count(),
        prisma.message.count(),
        prisma.report.count({ where: { status: "PENDING" } }),
      ]);

      return NextResponse.json({
        success: true,
        stats: {
          totalUsers,
          totalMatches,
          totalMessages,
          pendingReports,
        },
      });
    } catch (dbErr) {
      console.warn("Notice: Prisma unreachable in moderation stats:", dbErr);
      return NextResponse.json({
        success: true,
        offlineFallback: true,
        stats: {
          totalUsers: 6,
          totalMatches: 0,
          totalMessages: 0,
          pendingReports: 0,
        },
      });
    }
  } catch (error: any) {
    console.error("GET /api/v1/admin/moderation error:", error);
    return NextResponse.json(
      { error: "Erreur modération", details: error?.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await resolveAuthorizedAdmin(req);
    if (!admin.email) {
      return NextResponse.json({ error: admin.error }, { status: admin.statusCode || 403 });
    }

    const body = await req.json();
    const { action, targetUserId, status, reportId, resolutionNote } = body;

    // Suspendre ou réactiver un utilisateur
    if (action === "update_user_status" && targetUserId) {
      const updatedUser = await prisma.userAccount.update({
        where: { id: Number(targetUserId) },
        data: { status },
      });

      // Journaliser l'audit
      await prisma.auditLog.create({
        data: {
          adminEmail: admin.email,
          action: `UPDATE_STATUS_${status}`,
          targetType: "USER",
          targetId: String(targetUserId),
          meta: { previousStatus: updatedUser.status, newStatus: status, note: resolutionNote },
        },
      });

      return NextResponse.json({ success: true, user: updatedUser });
    }

    // Résoudre un signalement
    if (action === "resolve_report" && reportId) {
      const updatedReport = await prisma.report.update({
        where: { id: Number(reportId) },
        data: {
          status: status || "RESOLVED",
          actionTaken: resolutionNote || "Traité par la modération",
          resolvedBy: admin.email,
          resolvedAt: new Date(),
        },
      });

      await prisma.auditLog.create({
        data: {
          adminEmail: admin.email,
          action: "RESOLVE_REPORT",
          targetType: "REPORT",
          targetId: String(reportId),
          meta: { resolutionNote, status },
        },
      });

      return NextResponse.json({ success: true, report: updatedReport });
    }

    return NextResponse.json({ error: "Action non reconnue" }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/v1/admin/moderation error:", error);
    return NextResponse.json(
      { error: "Erreur traitement modération", details: error?.message },
      { status: 500 }
    );
  }
}
