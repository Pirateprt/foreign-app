import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const FCFA_PAR_POINT = 0.5;

async function ensureColumns() {
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Utilisateur ADD COLUMN pointsConvertis INTEGER DEFAULT 0`
    );
  } catch {
    /* colonne déjà là */
  }
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Utilisateur ADD COLUMN points INTEGER DEFAULT 0`
    );
  } catch {
    /* colonne déjà là */
  }
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Utilisateur ADD COLUMN soldePortefeuille REAL DEFAULT 0`
    );
  } catch {
    /* colonne déjà là */
  }
}

async function pointsDepuisReservations(utilisateurId: number) {
  try {
    const resas = await prisma.reservation.findMany({
      where: { utilisateurId },
    });
    const total = resas.reduce(
      (s, r) => s + Number((r as any).montant || 0),
      0
    );
    return Math.floor(total / 200);
  } catch {
    return 0;
  }
}

async function lireUser(utilisateurId: number) {
  const rows: any[] = await prisma.$queryRawUnsafe(
    `SELECT * FROM Utilisateur WHERE id = ?`,
    utilisateurId
  );
  return rows[0] || null;
}

export async function GET(req: NextRequest) {
  try {
    await ensureColumns();
    const utilisateurId = Number(
      req.nextUrl.searchParams.get("utilisateurId") || 6
    );
    const u = await lireUser(utilisateurId);
    const pointsCalc = await pointsDepuisReservations(utilisateurId);
    const pointsStockes = Number(u?.points ?? 0);
    const pointsConvertis = Number(u?.pointsConvertis ?? 0);
    const pointsBruts = Math.max(pointsCalc, pointsStockes);
    const points = Math.max(0, pointsBruts - pointsConvertis);
    const solde = Number(u?.soldePortefeuille ?? 0);

    return NextResponse.json({
      points,
      soldePortefeuille: solde,
      taux: "100 pts = 50 FCFA",
      valeurPoints: Math.floor(points * FCFA_PAR_POINT),
    });
  } catch (e: any) {
    console.error("GET portefeuille", e);
    return NextResponse.json(
      { message: e?.message || "Erreur" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureColumns();
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId || 6);
    const action = String(body.action || "convertir");

    const u = await lireUser(utilisateurId);
    if (!u) {
      return NextResponse.json(
        { message: "Utilisateur introuvable" },
        { status: 404 }
      );
    }

    if (action === "utiliser") {
      const montant = Number(body.montant || 0);
      const soldeActuel = Number(u.soldePortefeuille ?? 0);
      const utilise = Math.min(montant, soldeActuel);
      const nouveauSolde = Math.max(0, soldeActuel - utilise);

      await prisma.$executeRawUnsafe(
        `UPDATE Utilisateur SET soldePortefeuille = ? WHERE id = ?`,
        nouveauSolde,
        utilisateurId
      );

      return NextResponse.json({
        ok: true,
        utilise,
        soldePortefeuille: nouveauSolde,
        resteAPayer: Math.max(0, montant - utilise),
      });
    }

    const pointsCalc = await pointsDepuisReservations(utilisateurId);
    const pointsStockes = Number(u.points ?? 0);
    const pointsConvertis = Number(u.pointsConvertis ?? 0);
    const pointsBruts = Math.max(pointsCalc, pointsStockes);
    const pointsDispo = Math.max(0, pointsBruts - pointsConvertis);

    if (pointsDispo <= 0) {
      return NextResponse.json(
        { message: "Aucun point à convertir" },
        { status: 400 }
      );
    }

    const gain = Math.floor(pointsDispo * FCFA_PAR_POINT);
    const soldeActuel = Number(u.soldePortefeuille ?? 0);
    const nouveauSolde = soldeActuel + gain;
    const nouveauxConvertis = pointsConvertis + pointsDispo;

    await prisma.$executeRawUnsafe(
      `UPDATE Utilisateur
       SET soldePortefeuille = ?,
           pointsConvertis = ?,
           points = 0
       WHERE id = ?`,
      nouveauSolde,
      nouveauxConvertis,
      utilisateurId
    );

    return NextResponse.json({
      ok: true,
      pointsConvertis: pointsDispo,
      gainFcfa: gain,
      soldePortefeuille: nouveauSolde,
      pointsRestants: 0,
    });
  } catch (e: any) {
    console.error("POST portefeuille", e);
    return NextResponse.json(
      { message: e?.message || "Erreur conversion", detail: String(e) },
      { status: 500 }
    );
  }
}