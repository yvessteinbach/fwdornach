'use client';

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, FireExtinguisher, Pencil, Trash2 } from "lucide-react";

import { UebungEditDialog, type UebungItem } from "@/components/uebung/uebung-edit-dialog";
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

type Props = {
  initialUebungen: UebungItem[];
};

export function UebungListManager({ initialUebungen }: Props) {
  const router = useRouter();
  const [uebungen, setUebungen] = useState(initialUebungen);
  const [editing, setEditing] = useState<UebungItem | null>(null);
  const [deleting, setDeleting] = useState<UebungItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const beginEdit = (uebung: UebungItem) => {
    setEditing(uebung);
    setErrorMessage(null);
  };

  const handleSaved = (updated: UebungItem) => {
    setUebungen((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setEditing(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const handleDeleted = (id: number) => {
    setUebungen((current) => current.filter((item) => item.id !== id));
    setDeleting(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const exportUebung = (uebung: UebungItem) => {
    if (!isRenderableImage(uebung.imageUrl)) {
      setErrorMessage("Für diesen Eintrag ist kein exportierbares Bild vorhanden.");
      return;
    }

    downloadImage(uebung.imageUrl, `uebung-${uebung.id}.png`);
  };

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      {uebungen.length === 0 ? <EmptyState icon={FireExtinguisher} text="Noch keine Übungen erfasst." /> : null}

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {uebungen.map((uebung) => {
          return (
            <Card key={uebung.id} className="gap-4 overflow-hidden py-0 transition-shadow hover:shadow-md">
              {isRenderableImage(uebung.imageUrl) ? (
                <Image
                  src={uebung.imageUrl}
                  alt={uebung.impressionenText}
                  className="aspect-[27/32] w-full object-cover"
                  width={1080}
                  height={1280}
                  unoptimized
                />
              ) : (
                <div className="flex aspect-[27/32] flex-col items-center justify-center gap-3 bg-muted text-sm text-muted-foreground">
                  <FireExtinguisher className="size-10 opacity-40" />
                  Kein Bild vorhanden
                </div>
              )}
              <CardHeader>
                <CardTitle>{uebung.impressionenText}</CardTitle>
                <CardDescription>
                  {formatDisplayDate(uebung.datum)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-6 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => exportUebung(uebung)}>
                    <Download />
                    Exportieren
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => beginEdit(uebung)}>
                    <Pencil />
                    Bearbeiten
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Löschen"
                    onClick={() => setDeleting(uebung)}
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
        <UebungEditDialog item={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      ) : null}

      {deleting ? (
        <DeleteDialog
          title="Übung löschen"
          name={`die Übung „${deleting.impressionenText}“`}
          url={`/api/uebungen/${deleting.id}`}
          onClose={() => setDeleting(null)}
          onDeleted={() => handleDeleted(deleting.id)}
        />
      ) : null}
    </div>
  );
}
