
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

export async function GET() {
  try {
    const liste = await prisma.voiture.findMany({ orderBy: { id: "desc" } });
    return NextResponse.json({ voitures: liste });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur chargement voitures.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: 

Request) {
  try {
    const body = await request.json();
    const { marque, modele, ville, prixParJour, description, imageUrl } = body;

    if (!marque || !ville || !prixParJour) {
      return NextResponse.json(
        { error: "Marque, ville et prix sont obligatoires." },
        { status: 400 }
      );
    }

    const item = await prisma.voiture.create({
      data: {
        marque: String(marque).trim(),
        modele: modele ? String(modele).trim() : null,
        ville: String(ville).trim(),

        prixParJour: Number(prixParJour),
        description: description ? String(description) : null,
        imageUrl: imageUrl ? String(imageUrl) : null,
      } as any,
    });

    return NextResponse.json({ message: "Voiture ajoutée", item }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur ajout voiture.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {

  try {
    const body = await request.json();
    const { id, marque, modele, ville, prixParJour, description, imageUrl } = body;
    if (!id) return NextResponse.json({ error: "id requis." }, { status: 400 });

    const data: any = {};
    if (marque !== undefined) data.marque = String(marque).trim();
    if (modele !== undefined) data.modele = modele ? String(modele).trim() : null;
    if (ville !== undefined) data.ville = String(ville).trim();
    if (prixParJour !== undefined) data.prixParJour = Number(prixParJour);
    if (description !== undefined)
      data.description = description ? String(description) : null;
    if (imageUrl !== undefined)
      data.imageUrl = imageUrl ? 

String(imageUrl) : null;

    const updated = await prisma.voiture.update({
      where: { id: Number(id) },
      data,
    });
    return NextResponse.json({ message: "Voiture modifiée", item: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur modification.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {

    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: "id requis." }, { status: 400 });
    await prisma.voiture.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: "Voiture supprimée" });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur suppression.", details: String(error) },
      { status: 500 }
    );
  }
}
