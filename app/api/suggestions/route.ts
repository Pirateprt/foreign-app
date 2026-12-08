
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function normaliser(t: string) {
  return String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export async function GET(req: NextRequest) {
  try {
    const ville = (req.nextUrl.searchParams.get("ville") || "").trim();

    if (!ville) {
      return NextResponse.json(
        { error: "Paramètre ville manquant" },
        { status: 400 }
      );
    }

    const cible = normaliser(ville);

    const [voitures, films, attractions, evenements] = await Promise.all([
      prisma.voiture.findMany({ orderBy: { id: "desc" } }).catch(() => []),
      prisma.film.findMany({ orderBy: { id: "desc" } }).catch(() => []),
      prisma.attraction.findMany({ orderBy: { id: "desc" } }).catch(() => []),
      prisma.evenement.findMany({ orderBy: { id: "desc" } }).catch(() => []),
    ]);

    const filtreVille = (item: any) => {
      const v = normaliser(item.ville || item.lieu || item.destination || "");
      return v.includes(cible) || cible.includes(v);
    };

    const voituresF = (voitures as any[]).filter(filtreVille).slice(0, 4);
    const filmsF = (films as any[]).filter(filtreVille).slice(0, 6);
    const attractionsF = (attractions as any[]).filter(filtreVille).slice(0, 4);
    const evenementsF = (evenements as any[]).filter(filtreVille).slice(0, 4);

    // Salles uniques à partir des films filtrés
    const mapSalles = new Map<string, { nom: string; ville: string; nb: number }>();
    for (const f of filmsF) {
      const nom = f.cinema || f.salle || "Salle";

      const key = normaliser(nom);
      const exist = mapSalles.get(key);
      if (exist) exist.nb += 1;
      else mapSalles.set(key, { nom, ville: f.ville || ville, nb: 1 });
    }

    return NextResponse.json({
      ville,
      voitures: voituresF,
      salles: Array.from(mapSalles.values()),
      films: filmsF,
      attractions: attractionsF,
      evenements: evenementsF,
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: error?.message || "Erreur serveur" },
      { status: 500 }

    );
  }
}
