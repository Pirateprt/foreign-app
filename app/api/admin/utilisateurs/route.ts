import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const adminId = Number(req.nextUrl.searchParams.get("adminId") || 0);

    if (!adminId) {
      return NextResponse.json(
        { message: "adminId manquant (pas de session ?)" },
        { status: 400 }
      );
    }

    const admin = await prisma.utilisateur.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      return NextResponse.json(
        { message: "Admin introuvable id=" + adminId },
        { status: 403 }
      );
    }

    if (String(admin.role || "").toLowerCase() !== "admin") {
      return NextResponse.json(
        { message: "Rôle insuffisant: " + admin.role },
        { status: 403 }
      );
    }

    const users = await prisma.utilisateur.findMany({
      orderBy: { id: "asc" },
    });

    return NextResponse.json(
      users.map((u) => ({
        id: u.id,
        nom: u.nom,
        prenom: u.prenom,
        email: u.email,
        role: u.role || "voyageur",
      }))
    );
  } catch (e: any) {
    console.error("GET utilisateurs", e);
    return NextResponse.json(
      {
        message: e?.message || "Erreur serveur",
        detail: String(e),
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const adminId = Number(body.adminId || 0);
    const cibleId = Number(body.utilisateurId || body.id || 0);
    const nouveauRole = String(body.role || "").toLowerCase();

    const admin = await prisma.utilisateur.findUnique({
      where: { id: adminId },
    });
    if (!admin || String(admin.role || "").toLowerCase() !== "admin") {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }
    if (!cibleId || !["admin", "voyageur"].includes(nouveauRole)) {
      return NextResponse.json(
        { message: "Paramètres invalides" },
        { status: 400 }
      );
    }
    if (cibleId === adminId && nouveauRole !== "admin") {
      return NextResponse.json(
        { message: "Impossible de retirer votre propre rôle admin" },
        { status: 400 }
      );
    }

    const updated = await prisma.utilisateur.update({
      where: { id: cibleId },
      data: { role: nouveauRole },
    });

    return NextResponse.json({
      id: updated.id,
      nom: updated.nom,
      prenom: updated.prenom,
      email: updated.email,
      role: updated.role,
    });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "Erreur", detail: String(e) },
      { status: 500 }
    );
  }
}