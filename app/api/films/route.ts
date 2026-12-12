import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const liste = await prisma.film.findMany({ orderBy: { id: "desc" } });
    return NextResponse.json(liste);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur films", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await prisma.film.create({ data: body });
    return NextResponse.json(created);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Création impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}