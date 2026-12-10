import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const utilisateurId = Number(req.nextUrl.searchParams.get("utilisateurId"));
    if (!utilisateurId) {
      return NextResponse.json({ message: "utilisateurId requis" }, { status: 400 });
    }
    const liste = await prisma.reservation.findMany({
      where: { utilisateurId },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}