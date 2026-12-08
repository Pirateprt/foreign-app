
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Pour l'instant on logue seulement
    console.log("Contact support:", body);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Erreur" },
      { status: 500 }
    );
  }
}
