"use client";

import { useState } from "react";

import { BackgroundPicker } from "@/components/background-picker";
import { EditDialog } from "@/components/edit-dialog";
import { EinsatzFields } from "@/components/einsatz/einsatz-fields";
import { Label } from "@/components/ui/label";
import { usePoster } from "@/hooks/use-poster";
import { isRenderableImage } from "@/lib/dashboard-format";
import type { EinsatzPosterData } from "@/lib/poster";

export type EinsatzItem = EinsatzPosterData & {
  id: number;
  imageUrl: string;
  hintergrund: string | null;
};

type Props = {
  item: EinsatzItem;
  onClose: () => void;
  onSaved: (item: EinsatzItem) => void;
};

export function EinsatzEditDialog({ item, onClose, onSaved }: Props) {
  const [data, setData] = useState<EinsatzPosterData>({
    einsatznummer: item.einsatznummer,
    einsatzart: item.einsatzart,
    einsatzort: item.einsatzort,
    datum: item.datum,
    uhrzeit: item.uhrzeit,
    einsatztrupp: item.einsatztrupp,
  });
  const [background, setBackground] = useState(item.hintergrund);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { canvasRef, isReady, toDataUrl } = usePoster({ type: "einsatz", data }, background);
  const currentImage = isRenderableImage(item.imageUrl) ? item.imageUrl : null;

  const save = async () => {
    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/einsaetze/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          // Ohne Hintergrund bleibt das gespeicherte Bild unverändert.
          ...(background ? { hintergrund: background, imageUrl: toDataUrl() } : {}),
        }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(result?.error ?? "Die Änderungen konnten nicht gespeichert werden.");
        return;
      }

      onSaved((await response.json()) as EinsatzItem);
    } catch {
      setError("Die Änderungen konnten nicht gespeichert werden.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <EditDialog
      title="Einsatz bearbeiten"
      error={error}
      isSaving={isSaving}
      canSave={!background || isReady}
      onClose={onClose}
      onSave={save}
      preview={
        background ? (
          <canvas
            ref={canvasRef}
            width={1080}
            height={1280}
            aria-label="Vorschau"
            className="block h-auto w-full rounded-xl shadow-md"
          />
        ) : currentImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={currentImage} alt="Gespeichertes Bild" className="w-full rounded-xl shadow-md" />
        ) : (
          <div className="flex aspect-[27/32] items-center justify-center rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
            Wähle einen Hintergrund, um ein Bild zu erstellen.
          </div>
        )
      }
    >
      <EinsatzFields
        value={data}
        onChange={(field, value) => setData((current) => ({ ...current, [field]: value }))}
      />

      <div className="grid gap-2">
        <Label>Bild</Label>
        <BackgroundPicker
          showPresets
          value={background}
          onChange={setBackground}
          onError={setError}
          currentImage={item.hintergrund ? null : currentImage}
        />
        {!background && currentImage ? (
          <p className="text-xs text-muted-foreground">
            Damit geänderte Angaben auch im Bild stehen, wähle einen Hintergrund.
          </p>
        ) : null}
      </div>
    </EditDialog>
  );
}
