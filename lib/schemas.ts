import { z } from "zod";

import { formatEinsatznummer } from "@/lib/einsatznummer";

function requiredText(label: string, max = 200) {
  return z
    .string({ required_error: `${label} fehlt.` })
    .trim()
    .min(1, `${label} fehlt.`)
    .max(max, `${label} ist zu lang.`);
}

const datum = requiredText("Datum").regex(/^\d{4}-\d{2}-\d{2}$/, "Datum ist ungültig.");

const imageUrl = z
  .string({ required_error: "Bild fehlt." })
  .startsWith("data:image/", "Bild ist ungültig.");

// Vorlage aus /public oder ein hochgeladenes Foto.
const hintergrund = z
  .string()
  .regex(/^(\/[\w-]+\.png$|data:image\/)/, "Hintergrund ist ungültig.")
  .nullish();

export const galerieSchema = z.object({
  titel: requiredText("Titel"),
  bilder: z
    .array(
      z.object({
        foto: z.string().startsWith("data:image/", "Bild ist ungültig."),
        ecke: z.enum(["oben-links", "oben-rechts", "unten-links", "unten-rechts"]),
      })
    )
    .min(1, "Bitte mindestens ein Bild wählen.")
    .max(20, "Höchstens 20 Bilder pro Galerie."),
});

export const einsatzSchema = z.object({
  einsatznummer: requiredText("Einsatznummer", 50).transform(formatEinsatznummer),
  einsatzart: requiredText("Einsatzart"),
  einsatzort: requiredText("Einsatzort"),
  datum,
  uhrzeit: requiredText("Uhrzeit").regex(/^\d{2}:\d{2}(:\d{2})?$/, "Uhrzeit ist ungültig."),
  einsatztrupp: requiredText("Einsatztrupp"),
  hintergrund,
});

export const neuerEinsatzSchema = einsatzSchema.extend({ imageUrl });
// Beim Bearbeiten bleibt das Bild erhalten, wenn keines mitgeschickt wird.
export const geaenderterEinsatzSchema = einsatzSchema.extend({ imageUrl: imageUrl.optional() });

export const uebungSchema = z.object({
  impressionenText: requiredText("Übungstitel", 500),
  datum,
  hintergrund,
});

export const neueUebungSchema = uebungSchema.extend({ imageUrl });
export const geaenderteUebungSchema = uebungSchema.extend({ imageUrl: imageUrl.optional() });
