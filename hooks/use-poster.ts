"use client";

import { useEffect, useRef, useState } from "react";

import {
  drawEinsatzPoster,
  drawUebungPoster,
  exportPoster,
  type EinsatzPosterData,
  type PosterImages,
  type UebungPosterData,
} from "@/lib/poster";

type Poster =
  | { type: "einsatz"; data: EinsatzPosterData }
  | { type: "uebung"; data: UebungPosterData };

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/**
 * Zeichnet das Poster auf ein Canvas, sobald Schrift und Bilder geladen sind,
 * und neu bei jeder Änderung.
 */
export function usePoster(poster: Poster, background: string | null) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const images = useRef<{ source: string | null; loaded: PosterImages } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setIsReady(false);

    Promise.all([
      background ? loadImage(background) : null,
      loadImage("/Logo.png"),
      loadImage("/Einsatznummer_bg.png"),
      document.fonts.load("72px StretchPro"),
    ]).then(([backgroundImage, logo, numberBadge]) => {
      if (isCancelled) return;

      images.current = {
        source: background,
        loaded: { background: backgroundImage, logo, numberBadge },
      };
      setVersion((current) => current + 1);
    });

    return () => {
      isCancelled = true;
    };
  }, [background]);

  useEffect(() => {
    if (!canvas || !images.current) return;

    if (poster.type === "einsatz") {
      drawEinsatzPoster(canvas, poster.data, images.current.loaded);
    } else {
      drawUebungPoster(canvas, poster.data, images.current.loaded);
    }

    setIsReady(images.current.source === background);
  }, [canvas, poster, background, version]);

  return {
    canvasRef: setCanvas,
    isReady,
    toDataUrl: () => (canvas ? exportPoster(canvas) : null),
  };
}
