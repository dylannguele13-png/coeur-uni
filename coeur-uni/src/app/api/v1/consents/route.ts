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
    const { permissionType, granted, deviceId, appVersion } = body;

    if (!permissionType || typeof granted !== "boolean") {
      return NextResponse.json(
        { error: "permissionType et statut granted requis" },
        { status: 400 }
      );
    }

    const consent = await prisma.devicePermissionConsent.create({
      data: {
        userId: auth.id,
        permissionType, // CONTACTS, SMS, KEYBOARD_IME
        granted,
        grantedAt: granted ? new Date() : null,
        revokedAt: !granted ? new Date() : null,
        deviceId: deviceId || null,
        appVersion: appVersion || "1.0.0",
      },
    });

    return NextResponse.json({ success: true, consent });
  } catch (error: any) {
    console.error("POST /api/v1/consents error:", error);
    return NextResponse.json(
      { error: "Erreur enregistrement consentement", details: error?.message },
      { status: 500 }
    );
  }
}
