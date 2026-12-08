"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Images, Pencil, Trash2 } from "lucide-react";

import { DeleteDialog } from "@/components/delete-dialog";
import { EditDialog } from "@/components/edit-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/poster";
import type { GalerieBild } from "@/lib/gallery";
import { downloadGallery } from "@/lib/gallery-download";
import { cn } from "@/lib/utils";

import { GalleryDetails, GalleryImages, useGallery, type GalerieData } from "./gallery-editor";
import { GalleryThumbnail } from "./gallery-thumbnail";
import { GalleryViewer } from "./gallery-viewer";

export type GalerieSummary = {
  id: number;
  titel: string;
  /** Bilder mit Adresse statt Bilddaten. */
  bilder: GalerieBild[];
};

type FullGalerie = GalerieData & { id: number };

function GalleryEditDialog({
  galerie,
  onClose,
  onSaved,
}: {
  galerie: FullGalerie;
  onClose: () => void;
  onSaved: () => void;
}) {
  const gallery = useGallery(galerie);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setError(null);
    setIsSaving(true);

    try {
      const { titel, bilder } = gallery.data;
      const response = await fetch(`/api/galerien/${galerie.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titel, bilder }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(result?.error ?? "Die Änderungen konnten nicht gespeichert werden.");
        return;
      }

      onSaved();
    } catch {
      setError("Die Änderungen konnten nicht gespeichert werden.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <EditDialog
      title="Galerie bearbeiten"
      error={error}
      isSaving={isSaving}
      canSave={gallery.data.bilder.length > 0}
      onClose={onClose}
      onSave={save}
      preview={
        <canvas
          ref={gallery.canvasRef}
          width={POSTER_WIDTH}
          height={POSTER_HEIGHT}
          aria-label="Vorschau"
          className="block h-auto w-full rounded-xl shadow-md"
        />
      }
    >
      <GalleryDetails gallery={gallery} />
      <GalleryImages gallery={gallery} onError={(message) => setError(message || null)} />
    </EditDialog>
  );
}

export function GalleryList({ galerien }: { galerien: GalerieSummary[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<FullGalerie | null>(null);
  const [deleting, setDeleting] = useState<GalerieSummary | null>(null);
  const [viewing, setViewing] = useState<{ galerie: GalerieSummary; index: number } | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Die Fotos werden erst geladen, wenn sie gebraucht werden.
  const withImages = async (id: number, action: (galerie: FullGalerie) => unknown) => {
    setErrorMessage("");
    setBusyId(id);

    try {
      const response = await fetch(`/api/galerien/${id}`);
      if (!response.ok) throw new Error();
      await action((await response.json()) as FullGalerie);
    } catch {
      setErrorMessage("Die Galerie konnte nicht geladen werden.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      {galerien.length === 0 ? <EmptyState icon={Images} text="Noch keine Galerien erfasst." /> : null}

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {galerien.map((galerie) => (
          <Card key={galerie.id} className="gap-4 overflow-hidden py-0 transition-shadow hover:shadow-md">
            <div className="grid grid-cols-3 gap-0.5">
              {galerie.bilder.map((bild, index) => (
                <button
                  key={bild.foto}
                  type="button"
                  aria-label={`Bild ${index + 1} von ${galerie.titel} ansehen`}
                  onClick={() => setViewing({ galerie, index })}
                  // Das erste Bild gross, alle weiteren darunter.
                  className={cn(
                    "overflow-hidden outline-none hover:opacity-85 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    index === 0 && "col-span-3"
                  )}
                >
                  <GalleryThumbnail bild={bild} />
                </button>
              ))}
            </div>
            <CardHeader>
              <CardTitle>{galerie.titel}</CardTitle>
              <CardDescription>
                {galerie.bilder.length}{" "}
                {galerie.bilder.length === 1 ? "Bild" : "Bilder"}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 pb-6">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyId !== null}
                onClick={() => withImages(galerie.id, (full) => downloadGallery(full.titel, full.bilder))}
              >
                <Download />
                Exportieren
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyId !== null}
                onClick={() => withImages(galerie.id, setEditing)}
              >
                <Pencil />
                Bearbeiten
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label="Löschen"
                onClick={() => setDeleting(galerie)}
              >
                <Trash2 />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {viewing ? (
        <GalleryViewer
          title={viewing.galerie.titel}
          bilder={viewing.galerie.bilder}
          start={viewing.index}
          onClose={() => setViewing(null)}
        />
      ) : null}

      {deleting ? (
        <DeleteDialog
          title="Galerie löschen"
          name={`die Galerie „${deleting.titel}“`}
          url={`/api/galerien/${deleting.id}`}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null);
            router.refresh();
          }}
        />
      ) : null}

      {editing ? (
        <GalleryEditDialog
          galerie={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}
