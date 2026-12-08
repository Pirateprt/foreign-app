import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(
      req.nextUrl.searchParams.get("utilisateurId") || 0
    );

    const where = utilisateurId ? { utilisateurId } : {};

    const liste = await prisma.reservation.findMany({
      where,
      orderBy: { id: "desc" },
    });

    return NextResponse.json(liste);
  } catch (e: any) {
    console.error("GET reservations", e);
    return NextResponse.json(
      { message: e?.message || "Erreur GET" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const utilisateurId = Number(
      body.utilisateurId || body.idUtilisateur || 6
    );
    const typeService = String(body.typeService || body.type || "sejour");
    const serviceId = Number(body.serviceId || body.idService || 0) || null;

    const montant = Number(
      body.montant ??
        body.montantTotal ??
        body.total ??
        body.prix ??
        body.prixUnitaire ??
        0
    );

    const dateDebut = body.dateDebut ? String(body.dateDebut) : null;
    const dateFin = body.dateFin ? String(body.dateFin) : null;
    const ville = body.ville ? String(body.ville) : null;
    const statut = String(body.statut || "confirmee");

    const created = await prisma.reservation.create({
      data: {
        utilisateurId,
        typeService,
        serviceId,
        montant,
        statut,
        dateDebut,
        dateFin,
        ville,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e: any) {
    console.error("POST reservations", e);
    return NextResponse.json(
      { message: e?.message || "Erreur création réservation" },
      { status: 500 }
    );
  }
}