
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const liste = await prisma.film.findMany({
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: error?.message || "Erreur serveur" },
      { status: 500 }
    );

  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.titre || String(body.titre).trim() === "") {
      return NextResponse.json(
        { error: "Le titre du film est obligatoire" },
        { status: 400 }
      );
    }

    const film = await prisma.film.create({
      data: {
        titre: String(body.titre).trim(),
        genre: body.genre ? 

String(body.genre).trim() : null,
        duree: body.duree ? String(body.duree).trim() : null,
        prix:
          body.prix !== undefined && body.prix !== null && body.prix !== ""
            ? Number(body.prix)
            : null,
        imageUrl: body.imageUrl ? String(body.imageUrl).trim() : null,
        cinema: body.cinema ? String(body.cinema).trim() : null,
        ville: body.ville ? String(body.ville).trim() : null,
      },
    });

    return NextResponse.json(film, { status: 201 });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      { error: error?.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}
