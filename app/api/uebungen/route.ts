import { NextResponse } from "next/server";

import { parseBody, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { neueUebungSchema } from "@/lib/schemas";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const items = await prisma.uebung.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const body = await parseBody(request, neueUebungSchema);
  if (body.response) return body.response;

  const item = await prisma.uebung.create({ data: body.data });

  return NextResponse.json(item, { status: 201 });
}
