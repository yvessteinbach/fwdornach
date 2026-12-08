import Link from "next/link";
import { Plus } from "lucide-react";

import { GalleryList } from "@/components/galerie/gallery-list";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import type { Ecke } from "@/lib/gallery";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GaleriePage() {
  await requireUser();

  // Die Fotos selbst lädt der Browser einzeln nach.
  const galerien = await prisma.galerie.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      bilder: { orderBy: { position: "asc" }, select: { id: true, ecke: true } },
    },
  });

  return (
    <div className="w-full max-w-6xl">
      <PageHeader title="Alle Galerien" description={`${galerien.length} gespeicherte Einträge`}>
        <Button asChild>
          <Link href="/dashboard/galerie/erstellen">
            <Plus />
            Galerie erstellen
          </Link>
        </Button>
      </PageHeader>

      <GalleryList
        galerien={galerien.map(({ id, titel, bilder }) => ({
          id,
          titel,
          bilder: bilder.map((bild) => ({
            foto: `/api/galerien/bilder/${bild.id}`,
            ecke: bild.ecke as Ecke,
          })),
        }))}
      />
    </div>
  );
}
