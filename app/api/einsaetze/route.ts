import { NextResponse } from "next/server";

import { parseBody, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { neuerEinsatzSchema } from "@/lib/schemas";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const items = await prisma.einsatz.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const body = await parseBody(request, neuerEinsatzSchema);
  if (body.response) return body.response;

  const item = await prisma.einsatz.create({ data: body.data });

  return NextResponse.json(item, { status: 201 });
}
