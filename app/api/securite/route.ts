
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ancienMotDePasse, nouveauMotDePasse } = body;

    if (!id || !ancienMotDePasse || !nouveauMotDePasse) {
      return NextResponse.json(
        { error: "Tous les champs sont obligatoires" },
        { status: 400 }

      );
    }

    if (nouveauMotDePasse.length < 6) {
      return NextResponse.json(
        { error: "Le nouveau mot de passe doit avoir au moins 6 caractères" },
        { status: 400 }
      );
    }

    const user = await prisma.utilisateur.findUnique({
      where: { id: Number(id) },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Utilisateur introuvable" },
        { status: 404 }
      );

    }

    // Vérifier l'ancien mot de passe
    let ok = false;
    try {
      ok = await bcrypt.compare(ancienMotDePasse, user.motDePasse);
    } catch {
      ok = false;
    }
    // Fallback si ancien mot de passe en clair (anciens comptes)
    if (!ok && user.motDePasse === ancienMotDePasse) {
      ok = true;
    }

    if (!ok) {
      return NextResponse.json(
        { error: "Ancien mot de passe incorrect" },
        { status: 401 }
      );
    }

    const hash = await bcrypt.hash(nouveauMotDePasse, 10);

    await prisma.utilisateur.update({
      where: { id: Number(id) },
      data: { motDePasse: hash },
    });

    return NextResponse.json({ message: "Mot de passe modifié avec succès" });
  } catch (error: any) {
    console.error("Erreur sécurité:", error);
    return NextResponse.json(
      { error: error?.message || "Erreur serveur" },
      { status: 500 }

    );
  }
}
