import Link from "next/link";
import { Plus } from "lucide-react";

import { EinsatzListManager } from "@/components/einsatz/einsatz-list-manager";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getEinsatzList } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function EinsatzPage() {
  await requireUser();
  const einsaetze = await getEinsatzList();

  return (
    <div className="w-full max-w-6xl">
      <PageHeader title="Alle Einsätze" description={`${einsaetze.length} gespeicherte Einträge`}>
        <Button asChild>
          <Link href="/dashboard/einsatz/erstellen">
            <Plus />
            Einsatz erstellen
          </Link>
        </Button>
      </PageHeader>

      <EinsatzListManager initialEinsaetze={einsaetze} />
    </div>
  );
}
