
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const etablissements = await prisma.etablissement.findMany({
      orderBy: { id: "asc" },
    });
    return NextResponse.json(etablissements);
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Erreur" },
      { status: 500 }
    );
  }

}
