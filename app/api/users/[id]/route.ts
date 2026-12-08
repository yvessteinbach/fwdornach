import { NextResponse } from "next/server";

import { UserRole } from "@/generated/prisma/enums";
import { apiError, hasPrismaCode, parseId, requireApiUser } from "@/lib/api";
import { deleteUserAccount, setUserPassword } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/** Prüft Anmeldung, Admin-Rolle und ID. */
async function authorize(context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return { response: auth.response } as const;

  if (auth.user.role !== UserRole.ADMIN) {
    return { response: apiError("Keine Berechtigung.", 403) } as const;
  }

  const id = parseId((await context.params).id);
  if (!id) return { response: apiError("Ungültige ID.", 400) } as const;

  return { response: null, id, currentUser: auth.user } as const;
}

function handleError(error: unknown) {
  if (hasPrismaCode(error, "P2025")) {
    return apiError("Benutzer nicht gefunden.", 404);
  }

  return apiError(error instanceof Error ? error.message : "Aktion fehlgeschlagen.", 400);
}

export async function PATCH(request: Request, context: RouteContext) {
  const access = await authorize(context);
  if (access.response) return access.response;

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  try {
    await setUserPassword(access.id, password);
  } catch (error) {
    return handleError(error);
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const access = await authorize(context);
  if (access.response) return access.response;

  // So bleibt immer mindestens ein Administrator übrig.
  if (access.id === access.currentUser.id) {
    return apiError("Du kannst dein eigenes Konto nicht löschen.", 400);
  }

  try {
    await deleteUserAccount(access.id);
  } catch (error) {
    return handleError(error);
  }

  return NextResponse.json({ success: true });
}
