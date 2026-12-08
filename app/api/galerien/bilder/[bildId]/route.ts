import { apiError, parseId, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ bildId: string }>;
};

/** Liefert ein Foto als Bilddatei, damit die Übersicht nicht alle Fotos mitschicken muss. */
export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const id = parseId((await context.params).bildId);
  if (!id) return apiError("Ungültige ID.", 400);

  const bild = await prisma.galerieBild.findUnique({ where: { id }, select: { foto: true } });
  const match = bild?.foto.match(/^data:(image\/[\w.+-]+);base64,(.*)$/);
  if (!match) return apiError("Bild nicht gefunden.", 404);

  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "Content-Type": match[1],
      "X-Content-Type-Options": "nosniff",
      // Beim Bearbeiten entstehen neue IDs, der Inhalt einer ID ändert sich nie.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
