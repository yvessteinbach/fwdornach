import { downloadImage } from "@/lib/dashboard-format";
import { renderGalleryImage, type GalerieBild } from "@/lib/gallery";
import { createZip } from "@/lib/zip";

function toBytes(dataUrl: string) {
  const binary = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/**
 * Lädt alle Bilder mit eingesetztem Logo herunter. Mehrere Bilder kommen als eine
 * ZIP-Datei, weil Browser mehrere einzelne Downloads blockieren.
 */
export async function downloadGallery(titel: string, bilder: GalerieBild[]) {
  const name = titel.trim().replace(/[^\p{L}\p{N}]+/gu, "-") || "galerie";
  const files = [];

  for (const [index, bild] of bilder.entries()) {
    const number = String(index + 1).padStart(2, "0");
    files.push({ name: `${name}-${number}.jpg`, dataUrl: await renderGalleryImage(bild) });
  }

  if (files.length === 1) {
    downloadImage(files[0].dataUrl, files[0].name);
    return;
  }

  const zip = createZip(files.map((file) => ({ name: file.name, data: toBytes(file.dataUrl) })));
  const url = URL.createObjectURL(zip);
  downloadImage(url, `${name}.zip`);
  // Erst freigeben, wenn der Browser den Download übernommen hat.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
