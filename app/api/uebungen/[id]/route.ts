import { NextResponse } from "next/server";

import { getProtectedApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function getValidatedId(rawId: string) {
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = getValidatedId(rawId);

  if (!id) {
    return NextResponse.json({ error: "Ungültige ID." }, { status: 400 });
  }

  const body = await request.json();

  const uebung = await prisma.uebung.update({
    where: { id },
    data: {
      impressionenText: body.impressionenText,
      datum: body.datum,
    },
  });

  return NextResponse.json(uebung);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getProtectedApiUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = getValidatedId(rawId);

  if (!id) {
    return NextResponse.json({ error: "Ungültige ID." }, { status: 400 });
  }

  await prisma.uebung.delete({
    where: { id },
  });

  return NextResponse.json({ success: true });
}
