/** Reine Zahlen werden immer mindestens zweistellig: 1 wird zu 01. */
export function formatEinsatznummer(value: string) {
  const trimmed = value.trim();

  return /^\d+$/.test(trimmed) ? String(Number(trimmed)).padStart(2, "0") : trimmed;
}

/** Die nächste freie Nummer nach der höchsten reinen Zahl. */
export function nextEinsatznummer(existing: string[]) {
  const numbers = existing.filter((value) => /^\d+$/.test(value.trim())).map(Number);

  return formatEinsatznummer(String(Math.max(0, ...numbers) + 1));
}
