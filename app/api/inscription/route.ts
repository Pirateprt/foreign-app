import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifierMotDePasse } from "../../lib/password";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const nom = String(body.nom || "").trim();
    const prenom = String(body.prenom || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const motDePasse = String(body.motDePasse || body.password || "");
    const telephone = String(body.telephone || "").trim() || null;

    if (!nom || !prenom || !email || !motDePasse) {
      return NextResponse.json(
        { message: "Tous les champs obligatoires doivent être remplis" },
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

    const existe = await prisma.utilisateur.findFirst({ where: { email } });
    if (existe) {
      return NextResponse.json(
        { message: "Cet email est déjà utilisé" },
        { status: 409 }
      );
    }

    let hash = motDePasse;
    try {
      const bcrypt = require("bcryptjs");
      hash = await bcrypt.hash(motDePasse, 10);
    } catch {
      hash = motDePasse;
    }

    const user = await prisma.utilisateur.create({
      data: {
        nom,
        prenom,
        email,
        motDePasse: hash,
        telephone,
        role: "voyageur", // jamais admin à l'inscription
      } as any,
    });

    return NextResponse.json({
      id: user.id,
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
      role: user.role || "voyageur",
    });
  } catch (e: any) {
    console.error("POST inscription", e);
    return NextResponse.json(
      { message: e?.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}