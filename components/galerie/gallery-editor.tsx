"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  drawGalleryImage,
  ECKEN,
  loadImage,
  MAX_BILDER,
  type Ecke,
  type GalerieBild,
} from "@/lib/gallery";
import { readPhoto } from "@/lib/image";
import { cn } from "@/lib/utils";

import { GalleryThumbnail } from "./gallery-thumbnail";

export type GalerieData = {
  titel: string;
  bilder: GalerieBild[];
};

/** Zustand einer Galerie inklusive Vorschau des gewählten Bildes. */
export function useGallery(initial: GalerieData) {
  const [data, setData] = useState(initial);
  const [selected, setSelected] = useState(0);
  const [ecke, setEcke] = useState<Ecke>(initial.bilder[0]?.ecke ?? "oben-links");
  const [forAll, setForAll] = useState(
    initial.bilder.every((bild) => bild.ecke === initial.bilder[0]?.ecke)
  );
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  const current = data.bilder[selected];
  const currentEcke = current?.ecke ?? ecke;

  useEffect(() => {
    if (!canvas) return;
    let isCancelled = false;

    Promise.all([current ? loadImage(current.foto) : null, loadImage("/Logo.png")]).then(
      ([photo, logo]) => {
        if (!isCancelled) drawGalleryImage(canvas, photo, logo, currentEcke);
      }
    );

    return () => {
      isCancelled = true;
    };
  }, [canvas, current, currentEcke]);

  const setBilder = (update: (bilder: GalerieBild[]) => GalerieBild[]) =>
    setData((previous) => ({ ...previous, bilder: update(previous.bilder) }));

  const chooseEcke = (next: Ecke) => {
    setEcke(next);
    setBilder((bilder) =>
      bilder.map((bild, index) => (forAll || index === selected ? { ...bild, ecke: next } : bild))
    );
  };

  const toggleForAll = (value: boolean) => {
    setForAll(value);
    if (value) {
      setEcke(currentEcke);
      setBilder((bilder) => bilder.map((bild) => ({ ...bild, ecke: currentEcke })));
    }
  };

  const addFiles = async (files: File[]) => {
    const free = MAX_BILDER - data.bilder.length;
    const added: GalerieBild[] = [];
    let failed = 0;

    for (const file of files.slice(0, free)) {
      try {
        added.push({ foto: await readPhoto(file), ecke });
      } catch {
        failed += 1;
      }
    }

    setBilder((bilder) => [...bilder, ...added]);

    if (failed) return `${failed} Datei(en) konnten nicht gelesen werden.`;
    if (files.length > free) return `Höchstens ${MAX_BILDER} Bilder pro Galerie.`;
    return "";
  };

  const remove = (index: number) => {
    setBilder((bilder) => bilder.filter((_, i) => i !== index));
    setSelected((value) => Math.max(0, value > index || value === data.bilder.length - 1 ? value - 1 : value));
  };

  const move = (direction: -1 | 1) => {
    const target = selected + direction;
    if (target < 0 || target >= data.bilder.length) return;

    setBilder((bilder) => {
      const next = [...bilder];
      [next[selected], next[target]] = [next[target], next[selected]];
      return next;
    });
    setSelected(target);
  };

  return {
    data,
    setData,
    selected,
    setSelected,
    currentEcke,
    forAll,
    chooseEcke,
    toggleForAll,
    addFiles,
    remove,
    move,
    canvasRef: setCanvas,
  };
}

type Gallery = ReturnType<typeof useGallery>;

export function GalleryDetails({ gallery }: { gallery: Gallery }) {
  const { data, setData } = gallery;

  return (
    <div className="grid gap-2">
      <Label htmlFor="galerie-titel">Titel</Label>
      <Input
        id="galerie-titel"
        placeholder="z. B. Tag der offenen Tür"
        value={data.titel}
        onChange={(event) => setData((previous) => ({ ...previous, titel: event.target.value }))}
        required
      />
    </div>
  );
}

export function GalleryImages({
  gallery,
  onError,
}: {
  gallery: Gallery;
  onError: (message: string) => void;
}) {
  const { data, selected, currentEcke, forAll } = gallery;
  const [isReading, setIsReading] = useState(false);

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setIsReading(true);
    onError(await gallery.addFiles(files));
    setIsReading(false);
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label>Logo-Position</Label>
        <div role="radiogroup" aria-label="Logo-Position" className="grid grid-cols-2 gap-2">
          {ECKEN.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={currentEcke === value}
              onClick={() => gallery.chooseEcke(value)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-2.5 text-sm font-medium outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                currentEcke === value && "border-primary bg-primary/10 hover:bg-primary/10"
              )}
            >
              <span className="relative h-8 w-7 shrink-0 rounded border bg-muted">
                <span
                  className={cn(
                    "absolute size-2.5 rounded-sm bg-primary",
                    value.startsWith("oben") ? "top-0.5" : "bottom-0.5",
                    value.endsWith("links") ? "left-0.5" : "right-0.5"
                  )}
                />
              </span>
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            checked={forAll}
            onChange={(event) => gallery.toggleForAll(event.target.checked)}
          />
          Für alle Bilder gleich
        </label>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label>
            Bilder ({data.bilder.length}/{MAX_BILDER})
          </Label>
          {data.bilder.length > 1 ? (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              Reihenfolge
              <button
                type="button"
                aria-label="Gewähltes Bild nach vorne"
                className="rounded-md border p-1 hover:bg-muted disabled:opacity-40"
                disabled={selected === 0}
                onClick={() => gallery.move(-1)}
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Gewähltes Bild nach hinten"
                className="rounded-md border p-1 hover:bg-muted disabled:opacity-40"
                disabled={selected === data.bilder.length - 1}
                onClick={() => gallery.move(1)}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {data.bilder.map((bild, index) => (
            <div key={`${index}-${bild.foto.slice(-24)}`} className="relative">
              <button
                type="button"
                aria-label={`Bild ${index + 1} anzeigen`}
                aria-pressed={index === selected}
                onClick={() => gallery.setSelected(index)}
                className={cn(
                  "block w-full overflow-hidden rounded-xl border-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  index === selected ? "border-primary" : "border-transparent"
                )}
              >
                <GalleryThumbnail bild={bild} />
              </button>
              <button
                type="button"
                aria-label={`Bild ${index + 1} entfernen`}
                onClick={() => gallery.remove(index)}
                className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white hover:bg-primary"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}

          {data.bilder.length < MAX_BILDER ? (
            <label className="flex aspect-[27/32] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-center text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
              <ImagePlus className="size-5" />
              {isReading ? "Lädt..." : "Fotos wählen"}
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                disabled={isReading}
                onChange={handleFiles}
              />
            </label>
          ) : null}
        </div>
      </div>
    </div>
  );
}
