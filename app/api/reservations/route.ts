import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId);
    const typeService = String(body.typeService || body.type || "");
    const serviceId = Number(body.serviceId || body.idService || 0);
    const montant = Number(body.montant || body.total || body.prix || 0);
    const dateDebut = body.dateDebut ? new Date(body.dateDebut) : null;
    const dateFin = body.dateFin ? new Date(body.dateFin) : null;
    const quantite = Number(body.quantite || 1);
    const nomService = String(body.nom || body.nomService || "");

    if (!utilisateurId || !typeService) {
      return NextResponse.json({ message: "Données incomplètes" }, { status: 400 });
    }

    const created = await prisma.reservation.create({
      data: {
        utilisateurId,
        typeService,
        serviceId: serviceId || null,
        montant,
        quantite,
        dateDebut,
        dateFin,
        statut: "confirmee",
        nomService: nomService || null,
      } as any,
    });

    // points ForeignGold (0.5 pt / 100 FCFA)
    const points = Math.floor((montant / 100) * 0.5);
    if (points > 0) {
      try {
        await prisma.utilisateur.update({
          where: { id: utilisateurId },
          data: {
            niveauForeignGold: { increment: points },
          } as any,
        });
      } catch {
        /* ignore si colonne absente */
      }
    }

    return NextResponse.json(created);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Réservation impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(req.nextUrl.searchParams.get("utilisateurId"));
    if (!utilisateurId) {
      return NextResponse.json({ message: "utilisateurId requis" }, { status: 400 });
    }
    const liste = await prisma.reservation.findMany({
      where: { utilisateurId },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur réservations", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}