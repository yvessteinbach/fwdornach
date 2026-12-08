"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import type { GalerieBild } from "@/lib/gallery";
import { cn } from "@/lib/utils";

import { GalleryThumbnail } from "./gallery-thumbnail";

type GalleryViewerProps = {
  title: string;
  bilder: GalerieBild[];
  start: number;
  onClose: () => void;
};

const arrowClass =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white outline-none hover:bg-primary focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Grossansicht aller Bilder, blättern per Pfeiltasten oder Klick. */
export function GalleryViewer({ title, bilder, start, onClose }: GalleryViewerProps) {
  const [index, setIndex] = useState(start);
  const show = (next: number) => setIndex((next + bilder.length) % bilder.length);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") show(index - 1);
            if (event.key === "ArrowRight") show(index + 1);
          }}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col gap-3 text-white outline-none"
        >
          <div className="flex items-center justify-between gap-3">
            <Dialog.Title className="truncate font-semibold">
              {title} · {index + 1}/{bilder.length}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Schliessen"
              className="rounded-full p-2 outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>

          <div className="relative mx-auto w-full" style={{ maxWidth: "calc((100dvh - 11rem) * 0.84375)" }}>
            <div className="overflow-hidden rounded-xl">
              <GalleryThumbnail bild={bilder[index]} />
            </div>
            {bilder.length > 1 ? (
              <>
                <button type="button" aria-label="Voriges Bild" className={cn(arrowClass, "left-2")} onClick={() => show(index - 1)}>
                  <ChevronLeft />
                </button>
                <button type="button" aria-label="Nächstes Bild" className={cn(arrowClass, "right-2")} onClick={() => show(index + 1)}>
                  <ChevronRight />
                </button>
              </>
            ) : null}
          </div>

          <div className="flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
            {bilder.map((bild, position) => (
              <button
                key={bild.foto}
                type="button"
                aria-label={`Bild ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  "w-12 shrink-0 overflow-hidden rounded-md border-2",
                  position === index ? "border-primary" : "border-transparent opacity-60"
                )}
              >
                <GalleryThumbnail bild={bild} />
              </button>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
