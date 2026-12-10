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
    const liste = await prisma.favori.findMany({
      where: { utilisateurId },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(liste);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Erreur favoris", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const utilisateurId = Number(body.utilisateurId);
    const serviceId = Number(body.serviceId);
    const typeService = String(body.typeService || "");

    if (!utilisateurId || !serviceId || !typeService) {
      return NextResponse.json({ message: "Champs manquants" }, { status: 400 });
    }

    const existing = await prisma.favori.findFirst({
      where: { utilisateurId, serviceId, typeService },
    });
    if (existing) {
      return NextResponse.json(existing);
    }

    const created = await prisma.favori.create({
      data: { utilisateurId, serviceId, typeService },
    });
    return NextResponse.json(created);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Ajout favori impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ message: "id requis" }, { status: 400 });
    }
    await prisma.favori.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { message: "Suppression impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}