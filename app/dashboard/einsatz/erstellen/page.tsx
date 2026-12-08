import EinsatzCreator from "@/components/einsatz/einsatz-creator";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { nextEinsatznummer } from "@/lib/einsatznummer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EinsatzErstellenPage() {
  await requireUser();
  const einsaetze = await prisma.einsatz.findMany({ select: { einsatznummer: true } });

  return (
    <div className="w-full max-w-5xl">
      <PageHeader
        title="Einsatz erstellen"
        description="Angaben erfassen, Vorschau prüfen und als Bild exportieren."
      />
      <EinsatzCreator
        nextNumber={nextEinsatznummer(einsaetze.map((einsatz) => einsatz.einsatznummer))}
      />
    </div>
  );
}
