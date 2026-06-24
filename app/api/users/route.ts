import { NextResponse } from "next/server";

import { UserRole } from "@/generated/prisma/enums";
import { createUserAccount, getProtectedApiUser } from "@/lib/auth";

export async function POST(request: Request) {
  const currentUser = await getProtectedApiUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  if (currentUser.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Keine Berechtigung." }, { status: 403 });
  }

  const body = await request.json();
  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = body.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER;

  try {
    const user = await createUserAccount({
      username,
      password,
      role,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Benutzer konnte nicht erstellt werden.";

    const status = message.includes("Unique constraint") ? 409 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
