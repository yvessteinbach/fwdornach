import { UebungListManager } from "@/components/uebung/uebung-list-manager";
import { getUebungList } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function UebungPage() {
  const uebungen = await getUebungList();

  return (
    <div className="w-full max-w-6xl px-6 pb-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold">Alle Übungen</h1>
        <p className="text-muted-foreground mt-2">
          {uebungen.length} gespeicherte Einträge in der lokalen Datenbank.
        </p>
      </div>

      <UebungListManager initialUebungen={uebungen} />
    </div>
  );
}
