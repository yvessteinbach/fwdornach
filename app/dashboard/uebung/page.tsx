import Link from "next/link";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { UebungListManager } from "@/components/uebung/uebung-list-manager";
import { requireUser } from "@/lib/auth";
import { getUebungList } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function UebungPage() {
  await requireUser();
  const uebungen = await getUebungList();

  return (
    <div className="w-full max-w-6xl">
      <PageHeader title="Alle Übungen" description={`${uebungen.length} gespeicherte Einträge`}>
        <Button asChild>
          <Link href="/dashboard/uebung/erstellen">
            <Plus />
            Übung erstellen
          </Link>
        </Button>
      </PageHeader>

      <UebungListManager initialUebungen={uebungen} />
    </div>
  );
}
