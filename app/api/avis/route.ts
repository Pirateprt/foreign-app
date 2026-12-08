import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(
      req.nextUrl.searchParams.get("utilisateurId") || 0
    );
    if (!utilisateurId) return NextResponse.json([]);

    try {
      const avis = await prisma.avis.findMany({
        where: { utilisateurId },
        orderBy: { id: "desc" },
      });
      return NextResponse.json(avis);
    } catch {
      const rows: any[] = await prisma.$queryRawUnsafe(
        `SELECT * FROM Avis WHERE utilisateurId = ? ORDER BY id DESC`,
        utilisateurId
      );
      return NextResponse.json(rows || []);
    }
  } catch (e: any) {
    console.error("GET avis", e);
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId || 0);
    const typeService = String(body.typeService || body.type || "");
    const serviceId = Number(body.serviceId || body.idService || 0);
    const nomService = String(body.nomService || body.nom || "").trim();
    const note = Math.min(5, Math.max(1, Number(body.note || 5)));
    let commentaire = String(body.commentaire || body.texte || "").trim();

    if (!utilisateurId || !typeService || !serviceId || !commentaire) {
      return NextResponse.json(
        { message: "Champs manquants" },
        { status: 400 }
      );
    }

    // on met le nom dans le texte (pas de colonne nomService en base)
    if (nomService) {
      commentaire = `[${nomService}] ${commentaire}`;
    }

    // 1) essai Prisma classique (sans nomService)
    try {
      const created = await prisma.avis.create({
        data: {
          utilisateurId,
          typeService,
          serviceId,
          note,
          commentaire,
        } as any,
      });
      return NextResponse.json(created);
    } catch (e1: any) {
      console.error("create avis prisma", e1?.message);
    }

    // 2) SQL minimal
    try {
      await prisma.$executeRawUnsafe(
        `INSERT INTO Avis (utilisateurId, typeService, serviceId, note, commentaire)
         VALUES (?, ?, ?, ?, ?)`,
        utilisateurId,
        typeService,
        serviceId,
        note,
        commentaire
      );
      return NextResponse.json({ ok: true });
    } catch (e2: any) {
      console.error("create avis sql", e2?.message);
    }

    // 3) variantes de noms de colonnes
    try {
      await prisma.$executeRawUnsafe(
        `INSERT INTO Avis (utilisateurId, type, serviceId, note, texte)
         VALUES (?, ?, ?, ?, ?)`,
        utilisateurId,
        typeService,
        serviceId,
        note,
        commentaire
      );
      return NextResponse.json({ ok: true });
    } catch (e3: any) {
      return NextResponse.json(
        {
          message:
            e3?.message ||
            "Impossible d'enregistrer l'avis (colonnes incompatibles)",
        },
        { status: 500 }
      );
    }
  } catch (e: any) {
    console.error("POST avis", e);
    return NextResponse.json(
      { message: e?.message || "Erreur publication" },
      { status: 500 }
    );
  }
}