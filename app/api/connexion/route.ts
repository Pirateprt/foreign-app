import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const motDePasse = String(body.motDePasse || body.password || "");

    if (!email || !motDePasse) {
      return NextResponse.json(
        { message: "Email et mot de passe obligatoires" },
        { status: 400 }
      );
    }

    const user = await prisma.utilisateur.findFirst({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Aucun compte avec cet email" },
        { status: 401 }
      );
    }

    const hash = String((user as any).motDePasse || "");
    let valide = false;

    // 1) Texte clair (Prisma Studio / démo)
    if (hash === motDePasse) {
      valide = true;
    }

    // 2) bcrypt si le hash commence par $2
    if (!valide && hash.startsWith("$2")) {
      try {
        const bcrypt = require("bcryptjs");
        valide = await bcrypt.compare(motDePasse, hash);
      } catch {
        valide = false;
      }
    }

    if (!valide) {
      return NextResponse.json(
        { message: "Mot de passe incorrect" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: user.id,
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
      role: user.role || "voyageur",
      telephone: (user as any).telephone || null,
    });
  } catch (e: any) {
    console.error("POST connexion", e);
    return NextResponse.json(
      { message: e?.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}