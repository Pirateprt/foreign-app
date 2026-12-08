import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifierMotDePasse } from "../../lib/password";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const motDePasse = String(body.motDePasse || body.password || "");

    if (!email || !motDePasse) {
      return NextResponse.json(
        { message: "Email et nouveau mot de passe obligatoires" },
        { status: 400 }
      );
    }

    const { valide, regles } = verifierMotDePasse(motDePasse);
    if (!valide) {
      return NextResponse.json(
        {
          message: "Mot de passe trop faible",
          regles: regles.filter((r) => !r.ok).map((r) => r.label),
        },
        { status: 400 }
      );
    }

    const users = await prisma.utilisateur.findMany();
    const user = users.find(
      (u) => String(u.email || "").trim().toLowerCase() === email
    );

    if (!user) {
      return NextResponse.json(
        { message: "Aucun compte avec cet email" },
        { status: 404 }
      );
    }

    let hash = motDePasse;
    try {
      const bcrypt = require("bcryptjs");
      hash = await bcrypt.hash(motDePasse, 10);
    } catch {
      hash = motDePasse;
    }

    await prisma.utilisateur.update({
      where: { id: user.id },
      data: { motDePasse: hash },
    });

    return NextResponse.json({
      ok: true,
      message: "Mot de passe mis à jour. Vous pouvez vous connecter.",
    });
  } catch (e: any) {
    console.error("POST mot-de-passe-oublie", e);
    return NextResponse.json(
      { message: e?.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}