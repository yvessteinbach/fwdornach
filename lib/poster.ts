import { formatPosterDate } from "@/lib/dashboard-format";
import { formatEinsatznummer } from "@/lib/einsatznummer";

export type EinsatzPosterData = {
  einsatznummer: string;
  einsatzart: string;
  einsatzort: string;
  datum: string;
  uhrzeit: string;
  einsatztrupp: string;
};

export type UebungPosterData = {
  impressionenText: string;
  datum: string;
};

export type PosterImages = {
  background: HTMLImageElement | null;
  logo: HTMLImageElement | null;
  numberBadge: HTMLImageElement | null;
};

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1280;
// Gezeichnet wird in 1080x1280, ausgegeben in doppelter Auflösung wie die Vorlagen.
const EXPORT_SCALE = 2;
const EXPORT_QUALITY = 0.95;
const UEBUNG_MAX_LINES = 4;

/** Stellt das Canvas auf Exportauflösung und glattes Verkleinern ein. */
export function preparePosterContext(canvas: HTMLCanvasElement) {
  canvas.width = POSTER_WIDTH * EXPORT_SCALE;
  canvas.height = POSTER_HEIGHT * EXPORT_SCALE;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, 0, 0);
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

/** JPG statt PNG: bei Fotos kaum sichtbar anders, aber viel kleiner. */
export function exportPoster(canvas: HTMLCanvasElement) {
  return canvas.toDataURL("image/jpeg", EXPORT_QUALITY);
}

/** Füllt das ganze Format mittig aus, ohne das Bild zu verzerren. */
export function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  const scale = Math.max(POSTER_WIDTH / image.width, POSTER_HEIGHT / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.drawImage(image, (POSTER_WIDTH - width) / 2, (POSTER_HEIGHT - height) / 2, width, height);
}

function drawMultilineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  lineHeight: number
) {
  text.split("\n").forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

/** Breite, wenn die Zeichen einzeln gezeichnet werden (ohne Ligaturen). */
function textWidth(ctx: CanvasRenderingContext2D, text: string) {
  return [...text].reduce((width, char) => width + ctx.measureText(char).width, 0);
}

/** Bricht an Wortgrenzen um; überlange Wörter werden zeichenweise getrennt. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];

  for (const paragraph of text.trimEnd().split("\n")) {
    let line = "";

    for (const word of paragraph.split(" ").filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;

      if (textWidth(ctx, candidate) <= maxWidth) {
        line = candidate;
        continue;
      }

      if (line) lines.push(line);
      line = "";

      for (const char of word) {
        if (line && textWidth(ctx, line + char) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }

    lines.push(line);
  }

  return lines;
}

function fillTextNoLigatures(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  let currentX = x;

  for (const char of text) {
    ctx.fillText(char, currentX, y);
    currentX += ctx.measureText(char).width;
  }
}

/**
 * Zentriert anhand der sichtbaren Zeichen statt der Zeichenbreite, damit z. B. eine "1"
 * nicht verschoben wirkt. Zu langer Text wird verkleinert.
 */
function drawCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  fontSize: number,
  maxWidth = 140
) {
  ctx.textAlign = "left";
  ctx.font = `${fontSize}px StretchPro`;

  const width = ctx.measureText(text).width;
  if (width > maxWidth) {
    ctx.font = `${(fontSize * maxWidth) / width}px StretchPro`;
  }

  const box = ctx.measureText(text);
  const x = centerX + (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2;
  const y = centerY + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, x, y);
}

export function drawEinsatzPoster(
  canvas: HTMLCanvasElement,
  { einsatznummer, einsatzart, einsatzort, datum, uhrzeit, einsatztrupp }: EinsatzPosterData,
  { background: backgroundImage, logo: logoImage, numberBadge: einsatznummerBgImage }: PosterImages
) {
  const ctx = preparePosterContext(canvas);
  if (!ctx) return;

  ctx.clearRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  ctx.fillStyle = "#202020";
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  if (backgroundImage) {
    drawCover(ctx, backgroundImage);
  }

  ctx.font = "150px StretchPro";
  ctx.fillStyle = "#FFF";
  drawMultilineText(ctx, "EIN- \nSATZ", 50, 160, 120);

  if (einsatznummerBgImage) {
    ctx.drawImage(einsatznummerBgImage, 850, 80, 180, 180);
  }

  // Mitte des Flammenkörpers im Symbol oben rechts.
  ctx.fillStyle = "#FFF";
  drawCentered(ctx, "Nr.", 940, 167, 32);
  if (einsatznummer) {
    drawCentered(ctx, formatEinsatznummer(einsatznummer), 940, 207, 32);
  }

  ctx.font = "72px StretchPro";
  ctx.fillStyle = "#FFF";
  ctx.fontKerning = "none";

  const einsatzartMaxWidth = POSTER_WIDTH - 100;
  const einsatzartWords = einsatzart.split(" ");
  const einsatzartLines: string[] = [];
  let einsatzartCurrentLine = "";
  const einsatzartLineHeight = 70;
  const einsatzartBottomY = 900;

  for (const word of einsatzartWords) {
    const testLine = einsatzartCurrentLine
      ? `${einsatzartCurrentLine} ${word}`
      : word;

    if (
      ctx.measureText(testLine).width > einsatzartMaxWidth &&
      einsatzartCurrentLine
    ) {
      einsatzartLines.push(einsatzartCurrentLine);
      einsatzartCurrentLine = word;
    } else {
      einsatzartCurrentLine = testLine;
    }
  }

  if (einsatzartCurrentLine) {
    einsatzartLines.push(einsatzartCurrentLine);
  }

  const einsatzartStartY =
    einsatzartBottomY - (einsatzartLines.length - 1) * einsatzartLineHeight;

  einsatzartLines.forEach((line, index) => {
    fillTextNoLigatures(
      ctx,
      line,
      50,
      einsatzartStartY + index * einsatzartLineHeight
    );
  });

  ctx.font = "bold 42px sans-serif";
  ctx.fillStyle = "#FFF";
  const formattedDate = formatPosterDate(datum);

  ctx.fillText(`\u{1F30D} ${einsatzort}`, 50, 980);
  ctx.fillText(`\u{1F4C5} ${formattedDate}`, 50, 1060);
  ctx.fillText(`\u{1F551} ${uhrzeit}`, 50, 1140);
  ctx.fillText(`\u{1F468}\u200D\u{1F692} ${einsatztrupp}`, 50, 1220);

  if (logoImage) {
    const logoWidth = 160;
    const logoHeight = 200;
    const x = POSTER_WIDTH - logoWidth - 70;
    const y = POSTER_HEIGHT - logoHeight - 50;
    ctx.drawImage(logoImage, x, y, logoWidth, logoHeight);
  }
}

export function drawUebungPoster(
  canvas: HTMLCanvasElement,
  { impressionenText, datum }: UebungPosterData,
  { background: backgroundImage, logo: logoImage }: PosterImages
) {
  const ctx = preparePosterContext(canvas);
  if (!ctx) return;

  ctx.clearRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  ctx.fillStyle = "#202020";
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  if (backgroundImage) {
    drawCover(ctx, backgroundImage);
  }

  ctx.font = "72px StretchPro";
  ctx.fillStyle = "#FFF";
  ctx.fontKerning = "none";

  // Die letzte Zeile steht immer unten, weitere Zeilen und das Label wandern nach oben.
  const impressionLines = wrapText(ctx, impressionenText, POSTER_WIDTH - 100).slice(
    0,
    UEBUNG_MAX_LINES
  );
  const lineHeight = 70;
  const firstLineY = POSTER_HEIGHT - 70 - (impressionLines.length - 1) * lineHeight;

  impressionLines.forEach((line, index) => {
    fillTextNoLigatures(ctx, line, 50, firstLineY + index * lineHeight);
  });

  ctx.fillStyle = "#FFF";
  ctx.font = "bold 26px sans-serif";
  const labelText = "IMPRESSIONEN";
  const labelWidth = ctx.measureText(labelText).width;
  const labelHeight = 18;
  const labelBgPadding = 24;
  const labelBgRadius = 16;
  const labelBgX = 74 - labelBgPadding;
  const labelBgY =
    POSTER_HEIGHT - 130 - impressionLines.length * 70 - labelBgPadding;
  const labelBgWidth = labelWidth + 2 * labelBgPadding + 60;
  const labelBgHeight = labelHeight + 2 * labelBgPadding;
  const labelTextX = labelBgX + labelBgPadding;
  const labelTextY = labelBgY + labelBgPadding + labelHeight;

  ctx.beginPath();
  ctx.roundRect(labelBgX, labelBgY, labelBgWidth, labelBgHeight, labelBgRadius);
  ctx.fill();

  ctx.fillStyle = "#202020";
  ctx.fillText(labelText, labelTextX, labelTextY);

  const chevronY = labelTextY - 1;
  const chevronStartX = labelBgX + labelBgWidth - 70;

  ctx.font = "40px sans-serif";
  ctx.globalAlpha = 1;
  ctx.fillText("\u203a", chevronStartX, chevronY);
  ctx.globalAlpha = 0.7;
  ctx.fillText("\u203a", chevronStartX + 20, chevronY);
  ctx.globalAlpha = 0.3;
  ctx.fillText("\u203a", chevronStartX + 40, chevronY);
  ctx.globalAlpha = 1;

  const formattedDate = formatPosterDate(datum);
  ctx.fillStyle = "#FFF";
  ctx.font = "bold 26px sans-serif";
  const dateWidth = ctx.measureText(formattedDate).width;
  const dateHeight = 26;
  const dateBgPadding = 16;
  const dateBgRadius = 16;
  const dateBgX = POSTER_WIDTH - dateWidth - 50 - dateBgPadding;
  const dateBgY = 70 - dateBgPadding;
  const dateBgWidth = dateWidth + 2 * dateBgPadding;
  const dateBgHeight = dateHeight + 2 * dateBgPadding;
  const dateTextX = dateBgX + dateBgWidth / 2 - dateWidth / 2;
  const dateTextY = dateBgY + dateBgHeight / 2 + dateHeight / 2 - 2;

  ctx.beginPath();
  ctx.roundRect(dateBgX, dateBgY, dateBgWidth, dateBgHeight, dateBgRadius);
  ctx.fill();

  ctx.fillStyle = "#202020";
  ctx.fillText(formattedDate, dateTextX, dateTextY);

  if (logoImage) {
    ctx.drawImage(logoImage, 50, 50, 160, 200);
  }
}
