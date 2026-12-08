import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function calculerNiveau(points: number) {
  if (points >= 5000) return 3;
  if (points >= 1500) return 2;
  return 1;
}

async function getUserId(req: NextRequest) {
  const q = Number(req.nextUrl.searchParams.get("utilisateurId") || 0);
  if (q) return q;
  const jar = await cookies();
  const raw =
    jar.get("userId")?.value ||
    jar.get("utilisateurId")?.value ||
    jar.get("uid")?.value;
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
}

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ message: "Non connecté" }, { status: 401 });
    }

    const u = await prisma.utilisateur.findUnique({ where: { id: userId } });
    if (!u) {
      return NextResponse.json({ message: "Introuvable" }, { status: 404 });
    }

    let points = Number(
      (u as any).points ?? (u as any).pointsForeignGold ?? 0
    );

    // Calcul depuis TOUTES les réservations de cet utilisateur
    if (points <= 0) {
      let liste: any[] = [];
      try {
        liste = await prisma.reservation.findMany({
          where: { idUtilisateur: userId } as any,
        });
      } catch {
        try {
          liste = await prisma.reservation.findMany({
            where: { utilisateurId: userId } as any,
          });
        } catch {
          liste = [];
        }
      }

      let total = 0;
      for (const r of liste) {
        const m = Number(
          r.montantTotal ??
            r.prixTotal ??
            r.montant ??
            r.prix ??
            r.total ??
            0
        );
        total += m;
      }

      // 1 point = 100 FCFA
      points = Math.floor(total / 100);

      // Si toujours 0 mais il y a des réservations : 50 pts chacune
      if (points <= 0 && liste.length > 0) {
        points = liste.length * 50;
      }
    }

    const niveauStocke = Number(
      (u as any).niveauForeignGold ?? (u as any).niveau ?? 0
    );
    const niveau =
      niveauStocke >= 1 ? niveauStocke : calculerNiveau(points);
    const solde = Number(
      (u as any).soldePortefeuille ?? (u as any).solde ?? 0
    );

    return NextResponse.json({
      utilisateur: {
        id: u.id,
        prenom: (u as any).prenom,
        nom: (u as any).nom,
        email: (u as any).email,
        role: (u as any).role,
      },
      id: u.id,
      prenom: (u as any).prenom,
      nom: (u as any).nom,
      email: (u as any).email,
      points,
      niveau,
      soldePortefeuille: solde,
      nbReservationsCalculees: true,
    });
  } catch (e) {
    console.error("GET /api/mon-compte", e);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}