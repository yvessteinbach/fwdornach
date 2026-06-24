export { formatDisplayDate, isRenderableImage } from "@/lib/dashboard-format";

import { prisma } from "@/lib/prisma";

export async function getEinsatzList() {
  return prisma.einsatz.findMany({
    orderBy: [{ datum: "desc" }, { uhrzeit: "desc" }, { createdAt: "desc" }],
  });
}

export async function getEinsatzStats() {
  const einsaetze = await prisma.einsatz.findMany({
    orderBy: [{ datum: "desc" }, { createdAt: "desc" }],
  });

  const byArt = new Map<string, number>();
  const byOrt = new Map<string, number>();
  const byMonth = new Map<string, number>();

  for (const einsatz of einsaetze) {
    byArt.set(einsatz.einsatzart, (byArt.get(einsatz.einsatzart) ?? 0) + 1);
    byOrt.set(einsatz.einsatzort, (byOrt.get(einsatz.einsatzort) ?? 0) + 1);

    const monthKey = einsatz.datum.slice(0, 7);
    byMonth.set(monthKey, (byMonth.get(monthKey) ?? 0) + 1);
  }

  return {
    total: einsaetze.length,
    latest: einsaetze[0] ?? null,
    byArt: [...byArt.entries()].sort((a, b) => b[1] - a[1]),
    byOrt: [...byOrt.entries()].sort((a, b) => b[1] - a[1]),
    byMonth: [...byMonth.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([month, count]) => ({ month, count })),
  };
}

export async function getUebungList() {
  return prisma.uebung.findMany({
    orderBy: [{ datum: "desc" }, { createdAt: "desc" }],
  });
}

export async function getUebungStats() {
  const uebungen = await prisma.uebung.findMany({
    orderBy: [{ datum: "desc" }, { createdAt: "desc" }],
  });

  const byMonth = new Map<string, number>();

  for (const uebung of uebungen) {
    const monthKey = uebung.datum.slice(0, 7);
    byMonth.set(monthKey, (byMonth.get(monthKey) ?? 0) + 1);
  }

  return {
    total: uebungen.length,
    latest: uebungen[0] ?? null,
    byMonth: [...byMonth.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([month, count]) => ({ month, count })),
  };
}

function getDaysBetween(dateA: string, dateB: string) {
  const a = new Date(dateA);
  const b = new Date(dateB);

  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) {
    return null;
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  return Math.round((a.getTime() - b.getTime()) / millisecondsPerDay);
}

export async function getDashboardOverview() {
  const [einsatzStats, uebungStats] = await Promise.all([
    getEinsatzStats(),
    getUebungStats(),
  ]);

  const totalActivities = einsatzStats.total + uebungStats.total;
  const monthlyActivityMap = new Map<string, { einsaetze: number; uebungen: number }>();

  for (const entry of einsatzStats.byMonth) {
    monthlyActivityMap.set(entry.month, {
      einsaetze: entry.count,
      uebungen: 0,
    });
  }

  for (const entry of uebungStats.byMonth) {
    const existing = monthlyActivityMap.get(entry.month);

    monthlyActivityMap.set(entry.month, {
      einsaetze: existing?.einsaetze ?? 0,
      uebungen: entry.count,
    });
  }

  const monthlyActivity = [...monthlyActivityMap.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 6)
    .reverse()
    .map(([month, value]) => ({
      month,
      einsaetze: value.einsaetze,
      uebungen: value.uebungen,
      total: value.einsaetze + value.uebungen,
    }));

  const recentTimeline = [
    ...(einsatzStats.latest
      ? [
          {
            id: `einsatz-${einsatzStats.latest.id}`,
            type: "Einsatz",
            title: einsatzStats.latest.einsatzart,
            subtitle: `${einsatzStats.latest.einsatzort} · ${einsatzStats.latest.uhrzeit}`,
            date: einsatzStats.latest.datum,
          },
        ]
      : []),
    ...(uebungStats.latest
      ? [
          {
            id: `uebung-${uebungStats.latest.id}`,
            type: "Uebung",
            title: uebungStats.latest.impressionenText,
            subtitle: "Trainingsmodul",
            date: uebungStats.latest.datum,
          },
        ]
      : []),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const latestDates = [
    einsatzStats.latest?.datum ?? null,
    uebungStats.latest?.datum ?? null,
  ].filter((value): value is string => Boolean(value));

  const newestDate = latestDates.sort((a, b) => b.localeCompare(a))[0] ?? null;
  const previousDate = latestDates.sort((a, b) => b.localeCompare(a))[1] ?? null;

  return {
    einsatzStats,
    uebungStats,
    totalActivities,
    monthlyActivity,
    recentTimeline,
    readinessGapDays:
      newestDate && previousDate ? getDaysBetween(newestDate, previousDate) : null,
    coverageScore:
      totalActivities === 0
        ? 0
        : Math.min(
            100,
            Math.round(
              (einsatzStats.byOrt.length * 20 +
                uebungStats.total * 12 +
                einsatzStats.total * 8) /
                totalActivities
            )
          ),
  };
}
