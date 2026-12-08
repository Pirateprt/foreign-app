
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const utilisateurId = searchParams.get("utilisateurId");

    if (!utilisateurId) {
      return NextResponse.json(
        { error: "utilisateurId requis." },
        { status: 400 }
      );
    }

    const reservations = await prisma.reservation.findMany({

      where: { utilisateurId: Number(utilisateurId) },
      orderBy: { dateReservation: "desc" },
    });

    return NextResponse.json({ reservations });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des réservations." },
      { status: 500 }
    );
  }
}
