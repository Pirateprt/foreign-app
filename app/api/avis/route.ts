import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(req.nextUrl.searchParams.get("utilisateurId"));
    if (!utilisateurId) {
      return NextResponse.json({ message: "utilisateurId requis" }, { status: 400 });
    }
    const avis = await prisma.avis.findMany({
      where: { utilisateurId },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(avis);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur chargement avis", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId);
    const serviceId = Number(body.serviceId);
    const typeService = String(body.typeService || "");
    const note = Number(body.note || 5);
    const nomService = String(body.nomService || "");
    let commentaire = String(body.commentaire || "").trim();

    if (!utilisateurId || !serviceId || !typeService || !commentaire) {
      return NextResponse.json({ message: "Champs manquants" }, { status: 400 });
    }

    if (nomService) {
      commentaire = `[${nomService}] ${commentaire}`;
    }

    try {
      const created = await prisma.avis.create({
        data: {
          utilisateurId,
          serviceId,
          typeService,
          note: Math.min(5, Math.max(1, note)),
          commentaire,
        },
      });
      return NextResponse.json(created);
    } catch {
      await prisma.$executeRawUnsafe(
        `INSERT INTO Avis (utilisateurId, serviceId, typeService, note, commentaire) VALUES (?, ?, ?, ?, ?)`,
        utilisateurId,
        serviceId,
        typeService,
        Math.min(5, Math.max(1, note)),
        commentaire
      );
      return NextResponse.json({ ok: true });
    }
  } catch (e: any) {
    return NextResponse.json(
      { message: "Publication impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}