import { NextResponse } from "next/server";

import { getProtectedApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const einsaetze = await prisma.einsatz.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(einsaetze);
}

export async function POST(request: Request) {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const body = await request.json();

  const einsatz = await prisma.einsatz.create({
    data: {
      einsatznummer: body.einsatznummer,
      einsatzart: body.einsatzart,
      einsatzort: body.einsatzort,
      datum: body.datum,
      uhrzeit: body.uhrzeit,
      einsatztrupp: body.einsatztrupp,
      imageUrl: body.imageUrl,
    },
  });

  return NextResponse.json(einsatz, { status: 201 });
}
