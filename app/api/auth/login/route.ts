import { NextResponse } from "next/server";

import { signIn } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Benutzername und Passwort sind erforderlich." },
      { status: 400 }
    );
  }

  const user = await signIn(username, password);

  if (!user) {
    return NextResponse.json(
      { error: "Ungültige Anmeldedaten." },
      { status: 401 }
    );
  }

  return NextResponse.json({ user });
}
