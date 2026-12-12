import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const ville = req.nextUrl.searchParams.get("ville") || "";
    const liste = await prisma.attraction.findMany({
      where: ville
        ? { ville: { contains: ville } }
        : undefined,
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur attractions", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await prisma.attraction.create({ data: body });
    return NextResponse.json(created);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Création impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
 }