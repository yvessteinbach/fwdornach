const dateFormatter = new Intl.DateTimeFormat("de-CH", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const posterDateFormatter = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDisplayDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return dateFormatter.format(parsed);
}

/** Datum mit Wochentag, wie es auf den exportierten Bildern steht. */
export function formatPosterDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    return "";
  }

  return posterDateFormatter.format(new Date(year, month - 1, day));
}

export function isRenderableImage(imageUrl: string) {
  return imageUrl.startsWith("data:image/");
}

export function downloadImage(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  // Ältere Posts sind PNG, neue JPG: die Endung folgt dem Inhalt.
  link.download = dataUrl.startsWith("data:image/jpeg")
    ? filename.replace(/[.]png$/, ".jpg")
    : filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
