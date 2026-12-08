import { NextResponse } from "next/server";
import type { ZodType, ZodTypeDef } from "zod";

import { getCurrentUser } from "@/lib/auth";

export function apiError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Liest den JSON-Body und prüft ihn gegen das Schema. */
export async function parseBody<T>(request: Request, schema: ZodType<T, ZodTypeDef, unknown>) {
  const result = schema.safeParse(await request.json().catch(() => null));

  if (!result.success) {
    const issue = result.error.issues[0];
    // Ohne Pfad ist der Body selbst unbrauchbar (z. B. kein JSON).
    const message = issue?.path.length ? issue.message : "Ungültige Eingabe.";

    return { data: null, response: apiError(message, 400) } as const;
  }

  return { data: result.data, response: null } as const;
}

export async function requireApiUser() {
  const user = await getCurrentUser();

  return user
    ? ({ user, response: null } as const)
    : ({ user: null, response: apiError("Nicht angemeldet.", 401) } as const);
}

export function parseId(rawId: string) {
  const id = Number(rawId);

  return Number.isInteger(id) && id > 0 ? id : null;
}

export function hasPrismaCode(error: unknown, code: string) {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}
