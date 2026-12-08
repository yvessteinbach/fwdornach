import { NextResponse } from "next/server";

import { parseBody, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { galerieSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const body = await parseBody(request, galerieSchema);
  if (body.response) return body.response;

  const { titel, bilder } = body.data;
  const galerie = await prisma.galerie.create({
    data: {
      titel,
      bilder: { create: bilder.map((bild, position) => ({ ...bild, position })) },
    },
    select: { id: true },
  });

  return NextResponse.json(galerie, { status: 201 });
}
