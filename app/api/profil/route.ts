import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const id = Number(req.nextUrl.searchParams.get("utilisateurId") || 6);
    const u = await prisma.utilisateur.findUnique({ where: { id } });
    if (!u) {
      return NextResponse.json({ message: "Introuvable" }, { status: 404 });
    }
    return NextResponse.json(u);
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "Erreur" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.utilisateurId || body.id || 6);

    const data: any = {};
    if (body.prenom !== undefined) data.prenom = String(body.prenom);
    if (body.nom !== undefined) data.nom = String(body.nom);
    if (body.email !== undefined) data.email = String(body.email);
    if (body.telephone !== undefined) data.telephone = String(body.telephone);
    if (body.genre !== undefined) data.genre = body.genre || null;
    if (body.dateNaissance !== undefined) {
      data.dateNaissance = body.dateNaissance
        ? String(body.dateNaissance)
        : null;
    }
    if (body.adresse !== undefined) data.adresse = body.adresse || null;

    const updated = await prisma.utilisateur.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (e: any) {
    console.error("PUT profil", e);
    return NextResponse.json(
      { message: e?.message || "Enregistrement impossible" },
      { status: 500 }
    );
  }
}