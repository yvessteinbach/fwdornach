import { NextResponse } from "next/server";

import { getProtectedApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const uebungen = await prisma.uebung.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(uebungen);
}

export async function POST(request: Request) {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const body = await request.json();

  const uebung = await prisma.uebung.create({
    data: {
      impressionenText: body.impressionenText,
      datum: body.datum,
      imageUrl: body.imageUrl,
    },
  });

  return NextResponse.json(uebung, { status: 201 });
}
