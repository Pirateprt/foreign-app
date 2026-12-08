import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const userId = Number(req.nextUrl.searchParams.get("utilisateurId") || 6);

    const favoris = await prisma.favori.findMany({
      where: { utilisateurId: userId },
      orderBy: { id: "desc" },
    });

    const enrichis = await Promise.all(
      favoris.map(async (f) => {
        let nomService = "Service #" + f.serviceId;
        const type = (f.typeService || "").toLowerCase();
        const sid = f.serviceId;

        try {
          if (
            type.includes("sejour") ||
            type.includes("hotel") ||
            type.includes("etab")
          ) {
            const e = await prisma.etablissement.findUnique({
              where: { id: sid },
            });
            if (e?.nom) nomService = e.nom;
          } else if (type.includes("voiture")) {
            const v = await prisma.voiture.findUnique({ where: { id: sid } });
            if (v) {
              nomService =
                [(v as any).marque, (v as any).modele]
                  .filter(Boolean)
                  .join(" ") ||
                (v as any).nom ||
                nomService;
            }
          } else if (type.includes("cinema") || type.includes("film")) {
            const film = await prisma.film.findUnique({ where: { id: sid } });
            if (film)
              nomService =
                (film as any).titre || (film as any).nom || nomService;
          } else if (type.includes("attraction")) {
            const a = await prisma.attraction.findUnique({
              where: { id: sid },
            });
            if (a?.nom) nomService = a.nom;
          } else if (type.includes("even")) {
            const ev = await prisma.evenement.findUnique({
              where: { id: sid },
            });
            if (ev?.nom) nomService = ev.nom;
          }
        } catch {
          /* ignore */
        }

        return {
          id: f.id,
          typeService: f.typeService,
          idService: f.serviceId,
          serviceId: f.serviceId,
          nomService,
          createdAt: f.dateAjout,
        };
      })
    );

    return NextResponse.json(enrichis);
  } catch (e: any) {
    console.error("GET favoris", e);
    return NextResponse.json(
      { message: e?.message || "Erreur GET" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(
      body.utilisateurId || body.idUtilisateur || 6
    );
    const typeService = String(body.typeService || body.type || "");
    const serviceId = Number(
      body.serviceId || body.idService || 0
    );

    if (!typeService || !serviceId) {
      return NextResponse.json(
        { message: "typeService ou serviceId manquant" },
        { status: 400 }
      );
    }

    const created = await prisma.favori.create({
      data: {
        utilisateurId,
        typeService,
        serviceId,
      },
    });

    return NextResponse.json(created);
  } catch (e: any) {
    console.error("POST favoris", e);
    return NextResponse.json(
      { message: e?.message || "Erreur création favori" },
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

    await prisma.favori.deleteMany({
      where: { id, utilisateurId },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("DELETE favoris", e);
    return NextResponse.json(
      { message: e?.message || "Erreur DELETE" },
      { status: 500 }
    );
  }
}