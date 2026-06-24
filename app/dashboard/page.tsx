import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Flame,
  MapPinned,
  ShieldCheck,
  Siren,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDisplayDate, getDashboardOverview } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

function formatMonth(month: string) {
  const parsed = new Date(`${month}-01`);

  if (Number.isNaN(parsed.getTime())) {
    return month;
  }

  return parsed.toLocaleDateString("de-CH", {
    month: "short",
    year: "2-digit",
  });
}

export default async function DashboardPage() {
  const overview = await getDashboardOverview();
  const peakMonth = [...overview.monthlyActivity].sort((a, b) => b.total - a.total)[0];
  const topLocation = overview.einsatzStats.byOrt[0];
  const topEinsatzart = overview.einsatzStats.byArt[0];
  const maxMonthlyTotal = Math.max(
    ...overview.monthlyActivity.map((entry) => entry.total),
    1
  );

  return (
    <div className="w-full max-w-7xl px-4 pb-8 sm:px-6">
      <section className="relative overflow-hidden rounded-[2rem] border bg-card">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.18),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(251,191,36,0.15),transparent_30%),linear-gradient(135deg,rgba(15,23,42,0.04),transparent_60%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(248,113,113,0.16),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(250,204,21,0.12),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_60%)]" />
        <div className="relative grid gap-8 px-6 py-8 lg:grid-cols-[1.3fr_0.9fr] lg:px-8">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/75 px-3 py-1 text-xs font-medium uppercase text-muted-foreground backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-red-600" />
              Lagebild Feuerwehr Dornach
            </div>

            <div className="space-y-3">
              <h1 className="font-['StretchPro'] text-4xl leading-none sm:text-5xl">
                Dashboard
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {"Zentraler \u00dcberblick \u00fcber Eins\u00e4tze, \u00dcbungen und aktuelle"}
                {" "}
                {"Aktivit\u00e4t f\u00fcr die lokale Einsatzdokumentation."}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
                <p className="text-xs uppercase text-muted-foreground">
                  {"Gesamtaktivit\u00e4t"}
                </p>
                <p className="mt-3 text-3xl font-semibold">
                  {overview.totalActivities}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {overview.einsatzStats.total} {"Eins\u00e4tze und "}
                  {overview.uebungStats.total} {"\u00dcbungen erfasst"}
                </p>
              </div>

              <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
                <p className="text-xs uppercase text-muted-foreground">
                  {"H\u00f6chsteinsatz Monat"}
                </p>
                <p className="mt-3 text-3xl font-semibold">
                  {peakMonth ? peakMonth.total : 0}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {peakMonth ? formatMonth(peakMonth.month) : "Keine Monatsdaten"}
                </p>
              </div>

              <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
                <p className="text-xs uppercase text-muted-foreground">
                  Bereitschafts Takt
                </p>
                <p className="mt-3 text-3xl font-semibold">
                  {overview.readinessGapDays ?? 0}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {"Tage zwischen den letzten Eintr\u00e4gen"}
                </p>
              </div>
            </div>
          </div>

          <Card className="border-white/40 bg-background/80 py-0 shadow-xl backdrop-blur dark:border-white/10">
            <CardHeader className="border-b py-6">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="h-5 w-5 text-red-600" />
                Einsatzbereitschaft
              </CardTitle>
              <CardDescription>
                Schnellindikatoren aus den vorhandenen Lokal-Daten.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 py-6">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Abdeckung</span>
                  <span className="font-semibold">{overview.coverageScore}%</span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400"
                    style={{ width: `${overview.coverageScore}%` }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase text-muted-foreground">
                    {"H\u00e4ufigster Ort"}
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    {topLocation?.[0] ?? "Keine Daten"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {topLocation?.[1] ?? 0} {"dokumentierte Eins\u00e4tze"}
                  </p>
                </div>
                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase text-muted-foreground">
                    {"F\u00fchrende Einsatzart"}
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    {topEinsatzart?.[0] ?? "Keine Daten"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {topEinsatzart?.[1] ?? 0} {"Eintr\u00e4ge im Bestand"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <p className="text-xs uppercase text-muted-foreground">
                  Letzte Meldung
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {overview.recentTimeline[0]
                    ? formatDisplayDate(overview.recentTimeline[0].date)
                    : "Keine Daten"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {overview.recentTimeline[0]
                    ? `${overview.recentTimeline[0].type}: ${overview.recentTimeline[0].title}`
                    : "Sobald Eintr\u00e4ge vorhanden sind, erscheint hier das neueste Ereignis."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle>{"Aktivit\u00e4t der letzten Monate"}</CardTitle>
            <CardDescription>
              {"Kombinierte Entwicklung aus Eins\u00e4tzen und \u00dcbungen."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 py-6">
            {overview.monthlyActivity.map((entry) => (
              <div key={entry.month} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium">{formatMonth(entry.month)}</span>
                    <span className="ml-2 text-muted-foreground">
                      {entry.einsaetze} E / {entry.uebungen} U
                    </span>
                  </div>
                  <span className="font-semibold">{entry.total}</span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="bg-red-600"
                    style={{
                      width: `${(entry.einsaetze / maxMonthlyTotal) * 100}%`,
                    }}
                  />
                  <div
                    className="bg-amber-400"
                    style={{
                      width: `${(entry.uebungen / maxMonthlyTotal) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle>{"Letzte Aktivit\u00e4ten"}</CardTitle>
            <CardDescription>
              {"Direktzugriff auf die neuesten Eintr\u00e4ge."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 py-6">
            {overview.recentTimeline.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-4 rounded-2xl border p-4"
              >
                <div className="rounded-xl bg-muted p-3">
                  {entry.type === "Einsatz" ? (
                    <Siren className="h-5 w-5 text-red-600" />
                  ) : (
                    <Flame className="h-5 w-5 text-amber-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{entry.title}</p>
                    <span className="text-xs uppercase text-muted-foreground">
                      {entry.type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {entry.subtitle}
                  </p>
                  <p className="mt-3 text-sm">{formatDisplayDate(entry.date)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle className="flex items-center gap-2">
              <Siren className="h-5 w-5 text-red-600" />
              Einsatz Fokus
            </CardTitle>
            <CardDescription>Wichtige Kennzahlen aus der Einsatzlage.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 py-6 text-sm">
            <div className="flex items-center justify-between rounded-2xl border p-4">
              <span className="text-muted-foreground">{"Gesamte Eins\u00e4tze"}</span>
              <span className="text-xl font-semibold">
                {overview.einsatzStats.total}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border p-4">
              <span className="text-muted-foreground">Ortsabdeckung</span>
              <span className="text-xl font-semibold">
                {overview.einsatzStats.byOrt.length}
              </span>
            </div>
            <div className="rounded-2xl border p-4">
              <p className="text-muted-foreground">Letzter Einsatz</p>
              <p className="mt-2 font-semibold">
                {overview.einsatzStats.latest
                  ? overview.einsatzStats.latest.einsatzart
                  : "Keine Daten"}
              </p>
              <p className="mt-1 text-muted-foreground">
                {overview.einsatzStats.latest
                  ? `${overview.einsatzStats.latest.einsatzort} am ${formatDisplayDate(
                      overview.einsatzStats.latest.datum
                    )}`
                  : "Noch kein Einsatz gespeichert"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-amber-500" />
              {"\u00dcbungs Fokus"}
            </CardTitle>
            <CardDescription>Trainingsrhythmus und aktueller Stand.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 py-6 text-sm">
            <div className="flex items-center justify-between rounded-2xl border p-4">
              <span className="text-muted-foreground">{"Gesamte \u00dcbungen"}</span>
              <span className="text-xl font-semibold">
                {overview.uebungStats.total}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border p-4">
              <span className="text-muted-foreground">Aktive Monate</span>
              <span className="text-xl font-semibold">
                {overview.uebungStats.byMonth.length}
              </span>
            </div>
            <div className="rounded-2xl border p-4">
              <p className="text-muted-foreground">{"Letzte \u00dcbung"}</p>
              <p className="mt-2 font-semibold">
                {overview.uebungStats.latest?.impressionenText ?? "Keine Daten"}
              </p>
              <p className="mt-1 text-muted-foreground">
                {overview.uebungStats.latest
                  ? formatDisplayDate(overview.uebungStats.latest.datum)
                  : "Noch keine \u00dcbung gespeichert"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="py-0">
          <CardHeader className="border-b py-6">
            <CardTitle className="flex items-center gap-2">
              <MapPinned className="h-5 w-5 text-sky-600" />
              Schnellzugriffe
            </CardTitle>
            <CardDescription>Direkt zu den wichtigsten Bereichen.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 py-6">
            {[
              {
                href: "/dashboard/einsatz",
                label: "Eins\u00e4tze ansehen",
                copy: "Alle gespeicherten Einsatzmeldungen \u00f6ffnen",
              },
              {
                href: "/dashboard/uebung",
                label: "\u00dcbungen ansehen",
                copy: "Alle gespeicherten \u00dcbungen \u00f6ffnen",
              },
              {
                href: "/dashboard/einsatz/erstellen",
                label: "Einsatz erstellen",
                copy: "Neue Einsatzmeldung direkt erfassen",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between rounded-2xl border p-4 transition-colors hover:bg-muted/60"
              >
                <div>
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.copy}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
