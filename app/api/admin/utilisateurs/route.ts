import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const prisma = new PrismaClient();

function getAdminId(req: NextRequest): number | null {
  const raw =
    req.headers.get("x-admin-id") ||
    req.nextUrl.searchParams.get("adminId");
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : null;
}

async function assertAdmin(adminId: number | null) {
  if (!adminId) return false;
  try {
    const u = await prisma.utilisateur.findUnique({ where: { id: adminId } });
    return !!u && String(u.role || "").toLowerCase() === "admin";
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  try {
    if (!(await assertAdmin(getAdminId(req)))) {
      return NextResponse.json({ message: "Accès admin requis" }, { status: 403 });
    }
    const users = await prisma.utilisateur.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        role: true,
        niveauForeignGold: true,
        soldePortefeuille: true,
      },
    });
    return NextResponse.json(users);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Impossible de charger les utilisateurs", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const adminId = getAdminId(req);
    if (!(await assertAdmin(adminId))) {
      return NextResponse.json({ message: "Accès admin requis" }, { status: 403 });
    }
    const body = await req.json();
    const userId = Number(body.id || body.userId);
    const role = String(body.role || "").toLowerCase();
    if (!userId || !["admin", "voyageur"].includes(role)) {
      return NextResponse.json({ message: "id et role requis" }, { status: 400 });
    }
    if (adminId === userId && role !== "admin") {
      return NextResponse.json(
        { message: "Vous ne pouvez pas retirer votre propre rôle admin" },
        { status: 400 }
      );
    }
    const updated = await prisma.utilisateur.update({
      where: { id: userId },
      data: { role },
      select: { id: true, nom: true, prenom: true, email: true, role: true },
    });
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json(
      { message: "Mise à jour impossible", detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}