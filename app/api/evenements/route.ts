
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

export async function GET() {
  try {
    const liste = await prisma.evenement.findMany({ orderBy: { id: "desc" } });
    return NextResponse.json({ evenements: liste });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur chargement.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: 

Request) {
  try {
    const body = await request.json();
    const { nom, ville, prix, dateEvenement, description, imageUrl } = body;

    if (!nom || !ville || !prix) {
      return NextResponse.json(
        { error: "Nom, ville et prix sont obligatoires." },
        { status: 400 }
      );
    }

    const item = await prisma.evenement.create({
      data: {
        nom: String(nom).trim(),
        ville: String(ville).trim(),
        prix: Number(prix),
        dateEvenement: dateEvenement ? 

String(dateEvenement) : null,
        description: description ? String(description) : null,
        imageUrl: imageUrl ? String(imageUrl) : null,
      } as any,
    });

    return NextResponse.json({ message: "Événement ajouté", item }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur ajout.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {

  try {
    const body = await request.json();
    const { id, nom, ville, prix, dateEvenement, description, imageUrl } = body;
    if (!id) return NextResponse.json({ error: "id requis." }, { status: 400 });

    const data: any = {};
    if (nom !== undefined) data.nom = String(nom).trim();
    if (ville !== undefined) data.ville = String(ville).trim();
    if (prix !== undefined) data.prix = Number(prix);
    if (dateEvenement !== undefined)
      data.dateEvenement = dateEvenement ? String(dateEvenement) : null;
    if (description !== undefined)
      data.description = description ? String(description) : null;

    if (imageUrl !== undefined)
      data.imageUrl = imageUrl ? String(imageUrl) : null;

    const updated = await prisma.evenement.update({
      where: { id: Number(id) },
      data,
    });
    return NextResponse.json({ message: "Événement modifié", item: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur modification.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: 

Request) {
  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: "id requis." }, { status: 400 });
    await prisma.evenement.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: "Événement supprimé" });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur suppression.", details: String(error) },
      { status: 500 }
    );
  }
}
