import { NextResponse } from "next/server";

import { UserRole } from "@/generated/prisma/enums";
import { apiError, hasPrismaCode, requireApiUser } from "@/lib/api";
import { createUserAccount } from "@/lib/auth";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  if (auth.user.role !== UserRole.ADMIN) {
    return apiError("Keine Berechtigung.", 403);
  }

  const body = await request.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const role = body?.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER;

  try {
    const user = await createUserAccount({ username, password, role });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) {
      return apiError("Dieser Benutzername ist bereits vergeben.", 409);
    }

    return apiError(
      error instanceof Error ? error.message : "Benutzer konnte nicht erstellt werden.",
      400
    );
  }
}
