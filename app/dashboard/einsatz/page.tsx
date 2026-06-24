import { EinsatzListManager } from "@/components/einsatz/einsatz-list-manager";
import { getEinsatzList } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function EinsatzPage() {
  const einsaetze = await getEinsatzList();

  return (
    <div className="w-full max-w-6xl px-6 pb-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold">Alle Einsätze</h1>
        <p className="text-muted-foreground mt-2">
          {einsaetze.length} gespeicherte Einträge in der lokalen Datenbank.
        </p>
      </div>

      <EinsatzListManager initialEinsaetze={einsaetze} />
    </div>
  );
}
