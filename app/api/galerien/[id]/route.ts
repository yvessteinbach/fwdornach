import { NextResponse } from "next/server";

import { apiError, hasPrismaCode, parseBody, parseId, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { galerieSchema } from "@/lib/schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const NOT_FOUND = "Galerie nicht gefunden.";

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).id);
  if (!id) return apiError("Ungültige ID.", 400);

  const galerie = await prisma.galerie.findUnique({
    where: { id },
    include: { bilder: { orderBy: { position: "asc" }, select: { foto: true, ecke: true } } },
  });

  return galerie ? NextResponse.json(galerie) : apiError(NOT_FOUND, 404);
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).id);
  if (!id) return apiError("Ungültige ID.", 400);

  const body = await parseBody(request, galerieSchema);
  if (body.response) return body.response;

  const { titel, bilder } = body.data;

  try {
    await prisma.galerie.update({
      where: { id },
      data: {
        titel,
        // Die Bildliste wird als Ganzes ersetzt.
        bilder: {
          deleteMany: {},
          create: bilder.map((bild, position) => ({ ...bild, position })),
        },
      },
    });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return apiError(NOT_FOUND, 404);
    throw error;
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).id);
  if (!id) return apiError("Ungültige ID.", 400);

  try {
    await prisma.galerie.delete({ where: { id } });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return apiError(NOT_FOUND, 404);
    throw error;
  }

  return NextResponse.json({ success: true });
}
