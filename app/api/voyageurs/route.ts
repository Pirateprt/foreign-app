import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(
      req.nextUrl.searchParams.get("utilisateurId") || 6
    );
    const liste = await prisma.voyageur.findMany({
      where: { utilisateurId },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (e: any) {
    console.error("GET voyageurs", e);
    return NextResponse.json(
      { message: e?.message || "Erreur GET" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId || 6);
    const prenom = String(body.prenom || "").trim();
    const nom = String(body.nom || "").trim();
    const genre = body.genre ? String(body.genre) : null;
    const dateNaissance = body.dateNaissance
      ? String(body.dateNaissance)
      : null;

    if (!prenom || !nom) {
      return NextResponse.json(
        { message: "Prénom et nom obligatoires" },
        { status: 400 }
      );
    }

    const created = await prisma.voyageur.create({
      data: {
        utilisateurId,
        prenom,
        nom,
        genre,
        dateNaissance,
      },
    });

    return NextResponse.json(created);
  } catch (e: any) {
    console.error("POST voyageurs", e);
    return NextResponse.json(
      { message: e?.message || "Erreur création" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = Number(req.nextUrl.searchParams.get("id") || 0);
    const utilisateurId = Number(
      req.nextUrl.searchParams.get("utilisateurId") || 6
    );
    if (!id) {
      return NextResponse.json({ message: "id manquant" }, { status: 400 });
    }
    await prisma.voyageur.deleteMany({
      where: { id, utilisateurId },
    });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "Erreur DELETE" },
      { status: 500 }
    );
  }
}