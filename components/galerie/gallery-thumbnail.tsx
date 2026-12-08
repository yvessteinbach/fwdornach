/* eslint-disable @next/next/no-img-element */
import type { GalerieBild } from "@/lib/gallery";
import { cn } from "@/lib/utils";

/** Kleine Vorschau; Abstände und Logogrösse entsprechen dem exportierten Bild. */
export function GalleryThumbnail({ bild }: { bild: GalerieBild }) {
  return (
    <span className="relative block aspect-[27/32] w-full bg-muted">
      <img src={bild.foto} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <img
        src="/Logo.png"
        alt=""
        className={cn(
          "absolute aspect-[4/5] w-[14.8%]",
          bild.ecke.startsWith("oben") ? "top-[3.9%]" : "bottom-[3.9%]",
          bild.ecke.endsWith("links") ? "left-[4.6%]" : "right-[4.6%]"
        )}
      />
    </span>
  );
}
