import { prisma } from "@/lib/prisma";

export async function getEinsatzList() {
  return prisma.einsatz.findMany({
    orderBy: [{ datum: "desc" }, { uhrzeit: "desc" }, { createdAt: "desc" }],
  });
}

export async function getUebungList() {
  return prisma.uebung.findMany({
    orderBy: [{ datum: "desc" }, { createdAt: "desc" }],
  });
}

/** Häufigkeit je Wert, die grössten zuerst. */
function countBy(values: string[]) {
  const counts = new Map<string, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "de"));
}

function daysSince(date: string) {
  const parsed = new Date(date).getTime();

  if (Number.isNaN(parsed)) {
    return null;
  }

  return Math.max(0, Math.floor((Date.now() - parsed) / (1000 * 60 * 60 * 24)));
}

export async function getDashboardOverview() {
  // Ohne imageUrl: die Bilder sind gross und werden hier nicht gebraucht.
  const [einsaetze, uebungen] = await Promise.all([
    prisma.einsatz.findMany({
      select: { id: true, einsatzart: true, einsatzort: true, datum: true, uhrzeit: true },
    }),
    prisma.uebung.findMany({
      select: { id: true, impressionenText: true, datum: true },
    }),
  ]);

  const months = new Map<string, { einsaetze: number; uebungen: number }>();

  function addToMonth(date: string, key: "einsaetze" | "uebungen") {
    const month = date.slice(0, 7);
    const entry = months.get(month) ?? { einsaetze: 0, uebungen: 0 };
    entry[key] += 1;
    months.set(month, entry);
  }

  einsaetze.forEach((einsatz) => addToMonth(einsatz.datum, "einsaetze"));
  uebungen.forEach((uebung) => addToMonth(uebung.datum, "uebungen"));

  const monthlyActivity = [...months.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, value]) => ({
      month,
      ...value,
      total: value.einsaetze + value.uebungen,
    }));

  const timeline = [
    ...einsaetze.map((einsatz) => ({
      id: `einsatz-${einsatz.id}`,
      type: "Einsatz" as const,
      title: einsatz.einsatzart,
      subtitle: `${einsatz.einsatzort} · ${einsatz.uhrzeit} Uhr`,
      date: einsatz.datum,
    })),
    ...uebungen.map((uebung) => ({
      id: `uebung-${uebung.id}`,
      type: "Übung" as const,
      title: uebung.impressionenText,
      subtitle: "Übung",
      date: uebung.datum,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return {
    einsatzCount: einsaetze.length,
    uebungCount: uebungen.length,
    byArt: countBy(einsaetze.map((einsatz) => einsatz.einsatzart)),
    byOrt: countBy(einsaetze.map((einsatz) => einsatz.einsatzort)),
    monthlyActivity,
    recentTimeline: timeline.slice(0, 5),
    daysSinceLastEntry: timeline[0] ? daysSince(timeline[0].date) : null,
  };
}
