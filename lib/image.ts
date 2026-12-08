import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/poster";

/**
 * Schneidet ein hochgeladenes Foto mittig aufs Posterformat zu und verkleinert es
 * höchstens auf die Exportauflösung. Kleinere Fotos werden nicht vergrössert.
 */
export async function readPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const ratio = POSTER_WIDTH / POSTER_HEIGHT;
  const cropWidth = Math.min(bitmap.width, bitmap.height * ratio);
  const cropHeight = cropWidth / ratio;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(Math.min(cropWidth, POSTER_WIDTH * 2));
  canvas.height = Math.round(canvas.width / ratio);

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      bitmap,
      (bitmap.width - cropWidth) / 2,
      (bitmap.height - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }
  bitmap.close();

  return canvas.toDataURL("image/jpeg", 0.92);
}
