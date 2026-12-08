'use client';

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Siren, Pencil, Trash2 } from "lucide-react";

import { EinsatzEditDialog, type EinsatzItem } from "@/components/einsatz/einsatz-edit-dialog";
import { DeleteDialog } from "@/components/delete-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { downloadImage, formatDisplayDate, isRenderableImage } from "@/lib/dashboard-format";
import { formatEinsatznummer } from "@/lib/einsatznummer";

type Props = {
  initialEinsaetze: EinsatzItem[];
};

export function EinsatzListManager({ initialEinsaetze }: Props) {
  const router = useRouter();
  const [einsaetze, setEinsaetze] = useState(initialEinsaetze);
  const [editing, setEditing] = useState<EinsatzItem | null>(null);
  const [deleting, setDeleting] = useState<EinsatzItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const beginEdit = (einsatz: EinsatzItem) => {
    setEditing(einsatz);
    setErrorMessage(null);
  };

  const handleSaved = (updated: EinsatzItem) => {
    setEinsaetze((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setEditing(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const handleDeleted = (id: number) => {
    setEinsaetze((current) => current.filter((item) => item.id !== id));
    setDeleting(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const exportEinsatz = (einsatz: EinsatzItem) => {
    if (!isRenderableImage(einsatz.imageUrl)) {
      setErrorMessage("Für diesen Eintrag ist kein exportierbares Bild vorhanden.");
      return;
    }

    downloadImage(einsatz.imageUrl, `einsatz-${einsatz.einsatznummer}.png`);
  };

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      {einsaetze.length === 0 ? <EmptyState icon={Siren} text="Noch keine Einsätze erfasst." /> : null}

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {einsaetze.map((einsatz) => {
          return (
            <Card key={einsatz.id} className="gap-4 overflow-hidden py-0 transition-shadow hover:shadow-md">
              {isRenderableImage(einsatz.imageUrl) ? (
                <Image
                  src={einsatz.imageUrl}
                  alt={`Einsatz ${einsatz.einsatznummer}`}
                  className="aspect-[27/32] w-full object-cover"
                  width={1080}
                  height={1280}
                  unoptimized
                />
              ) : (
                <div className="flex aspect-[27/32] flex-col items-center justify-center gap-3 bg-muted text-sm text-muted-foreground">
                  <Siren className="size-10 opacity-40" />
                  Kein Bild vorhanden
                </div>
              )}
              <CardHeader>
                <CardTitle>{einsatz.einsatzart}</CardTitle>
                <CardDescription>
                  Nr. {formatEinsatznummer(einsatz.einsatznummer)} · {einsatz.einsatzort}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-6 text-sm">
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Datum:</span>{" "}
                    {formatDisplayDate(einsatz.datum)}
                  </p>
                  <p>
                    <span className="font-medium">Uhrzeit:</span> {einsatz.uhrzeit}
                  </p>
                  <p>
                    <span className="font-medium">Einsatztrupp:</span>{" "}
                    {einsatz.einsatztrupp}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => exportEinsatz(einsatz)}>
                    <Download />
                    Exportieren
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => beginEdit(einsatz)}>
                    <Pencil />
                    Bearbeiten
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Löschen"
                    onClick={() => setDeleting(einsatz)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editing ? (
        <EinsatzEditDialog item={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      ) : null}

      {deleting ? (
        <DeleteDialog
          title="Einsatz löschen"
          name={`Einsatz ${formatEinsatznummer(deleting.einsatznummer)} (${deleting.einsatzart})`}
          url={`/api/einsaetze/${deleting.id}`}
          onClose={() => setDeleting(null)}
          onDeleted={() => handleDeleted(deleting.id)}
        />
      ) : null}
    </div>
  );
}
