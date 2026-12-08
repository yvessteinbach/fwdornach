import { NextResponse } from "next/server";

import { apiError, hasPrismaCode, parseBody, parseId, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { geaenderterEinsatzSchema } from "@/lib/schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Prisma meldet P2025, wenn der Datensatz nicht (mehr) existiert.
function handleMissing(error: unknown) {
  if (hasPrismaCode(error, "P2025")) {
    return apiError("Einsatz nicht gefunden.", 404);
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).id);
  if (!id) return apiError("Ungültige ID.", 400);

  const body = await parseBody(request, geaenderterEinsatzSchema);
  if (body.response) return body.response;

  try {
    return NextResponse.json(await prisma.einsatz.update({ where: { id }, data: body.data }));
  } catch (error) {
    return handleMissing(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).id);
  if (!id) return apiError("Ungültige ID.", 400);

  try {
    await prisma.einsatz.delete({ where: { id } });
  } catch (error) {
    return handleMissing(error);
  }

  return NextResponse.json({ success: true });
}
