import {
  drawCover,
  exportPoster,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  preparePosterContext,
} from "@/lib/poster";

export const ECKEN = [
  { value: "oben-links", label: "Oben links" },
  { value: "oben-rechts", label: "Oben rechts" },
  { value: "unten-links", label: "Unten links" },
  { value: "unten-rechts", label: "Unten rechts" },
] as const;

export type Ecke = (typeof ECKEN)[number]["value"];

export const MAX_BILDER = 20;

// Gleiche Grösse wie auf den Einsatz- und Übungsbildern.
const LOGO_WIDTH = 160;
const LOGO_HEIGHT = 200;
const MARGIN = 50;

export type GalerieBild = {
  foto: string;
  ecke: Ecke;
};

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Bild konnte nicht geladen werden."));
    image.src = src;
  });
}

/**
 * Foto füllt das Format mittig aus, das Logo sitzt in der gewählten Ecke.
 * Ohne Foto bleibt die Fläche dunkel und zeigt nur die Position des Logos.
 */
export function drawGalleryImage(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement | null,
  logo: HTMLImageElement,
  ecke: Ecke
) {
  const ctx = preparePosterContext(canvas);
  if (!ctx) return;

  ctx.fillStyle = "#202020";
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  if (photo) {
    drawCover(ctx, photo);
  }

  const x = ecke.endsWith("links") ? MARGIN : POSTER_WIDTH - LOGO_WIDTH - MARGIN;
  const y = ecke.startsWith("oben") ? MARGIN : POSTER_HEIGHT - LOGO_HEIGHT - MARGIN;
  ctx.drawImage(logo, x, y, LOGO_WIDTH, LOGO_HEIGHT);
}

/** Fertiges Bild mit Logo zum Herunterladen. */
export async function renderGalleryImage({ foto, ecke }: GalerieBild) {
  const [photo, logo] = await Promise.all([loadImage(foto), loadImage("/Logo.png")]);
  const canvas = document.createElement("canvas");
  drawGalleryImage(canvas, photo, logo, ecke);

  return exportPoster(canvas);
}
