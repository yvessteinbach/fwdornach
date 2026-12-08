import Link from "next/link";
import { CalendarClock, FireExtinguisher, Plus, Siren, TrendingUp } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getDashboardOverview } from "@/lib/dashboard-data";
import { formatDisplayDate } from "@/lib/dashboard-format";

export const dynamic = "force-dynamic";

// Gegen Farbfehlsichtigkeit geprüftes Paar, in beiden Farbschemas gleich.
const EINSATZ_COLOR = "bg-[#dc2626]";
const UEBUNG_COLOR = "bg-[#ca8a04]";

function formatMonth(month: string) {
  const parsed = new Date(`${month}-01`);

  if (Number.isNaN(parsed.getTime())) {
    return month;
  }

  return parsed.toLocaleDateString("de-CH", { month: "short", year: "2-digit" });
}

function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  href,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
}) {
  const content = (
    <Card className="h-full gap-3 p-5 transition-colors group-hover:border-primary/50">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-3xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </Card>
  );

  return href ? (
    <Link href={href} className="group rounded-2xl">
      {content}
    </Link>
  ) : (
    content
  );
}

function Ranking({ entries }: { entries: { label: string; count: number }[] }) {
  const max = entries[0]?.count ?? 1;

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Einsätze erfasst.</p>;
  }

  return (
    <ul className="space-y-4">
      {entries.slice(0, 5).map((entry) => (
        <li key={entry.label}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <span className="truncate">{entry.label}</span>
            <span className="font-semibold tabular-nums">{entry.count}</span>
          </div>
          <div className="h-2 rounded-r-sm bg-muted">
            <div
              className={`h-2 rounded-r-sm ${EINSATZ_COLOR}`}
              style={{ width: `${(entry.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function DashboardPage() {
  await requireUser();
  const overview = await getDashboardOverview();
  const maxMonthlyTotal = Math.max(...overview.monthlyActivity.map((entry) => entry.total), 1);
  const peakMonth = [...overview.monthlyActivity].sort((a, b) => b.total - a.total)[0];
  const days = overview.daysSinceLastEntry;

  return (
    <div className="w-full max-w-6xl space-y-6">
      <PageHeader title="Dashboard" description="Einsätze und Übungen der Feuerwehr Dornach.">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/uebung/erstellen">
              <Plus />
              Übung
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/einsatz/erstellen">
              <Plus />
              Einsatz
            </Link>
          </Button>
        </div>
      </PageHeader>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Einsätze"
          value={overview.einsatzCount}
          hint="Alle ansehen"
          icon={Siren}
          href="/dashboard/einsatz"
        />
        <StatTile
          label="Übungen"
          value={overview.uebungCount}
          hint="Alle ansehen"
          icon={FireExtinguisher}
          href="/dashboard/uebung"
        />
        <StatTile
          label="Aktivster Monat"
          value={peakMonth ? formatMonth(peakMonth.month) : "–"}
          hint={peakMonth ? `${peakMonth.total} Einträge` : "Noch keine Daten"}
          icon={TrendingUp}
        />
        <StatTile
          label="Letzter Eintrag"
          value={days === null ? "–" : days === 0 ? "Heute" : `${days} T.`}
          hint={days === null ? "Noch keine Daten" : days === 0 ? "Neu erfasst" : "Tage seither"}
          icon={CalendarClock}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aktivität nach Monat</CardTitle>
            <CardDescription>Die letzten sechs Monate mit Einträgen.</CardDescription>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${EINSATZ_COLOR}`} />
                Einsätze
              </span>
              <span className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${UEBUNG_COLOR}`} />
                Übungen
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {overview.monthlyActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">Noch keine Daten.</p>
            ) : null}
            {overview.monthlyActivity.map((entry) => (
              <div
                key={entry.month}
                className="grid grid-cols-[4.5rem_1fr_1.5rem] items-center gap-3 text-sm"
                title={`${formatMonth(entry.month)}: ${entry.einsaetze} Einsätze, ${entry.uebungen} Übungen`}
              >
                <span className="text-muted-foreground">{formatMonth(entry.month)}</span>
                <div className="flex h-3 gap-0.5">
                  {entry.einsaetze > 0 ? (
                    <div
                      className={`last:rounded-r-sm ${EINSATZ_COLOR}`}
                      style={{ width: `${(entry.einsaetze / maxMonthlyTotal) * 100}%` }}
                    />
                  ) : null}
                  {entry.uebungen > 0 ? (
                    <div
                      className={`last:rounded-r-sm ${UEBUNG_COLOR}`}
                      style={{ width: `${(entry.uebungen / maxMonthlyTotal) * 100}%` }}
                    />
                  ) : null}
                </div>
                <span className="text-right font-semibold tabular-nums">{entry.total}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Letzte Aktivitäten</CardTitle>
            <CardDescription>Die fünf neuesten Einträge.</CardDescription>
          </CardHeader>
          <CardContent>
            {overview.recentTimeline.length === 0 ? (
              <p className="text-sm text-muted-foreground">Noch keine Daten.</p>
            ) : null}
            <ul className="divide-y">
              {overview.recentTimeline.map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="rounded-xl bg-muted p-2.5">
                    {entry.type === "Einsatz" ? (
                      <Siren className="size-4 text-[#dc2626]" />
                    ) : (
                      <FireExtinguisher className="size-4 text-[#ca8a04]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{entry.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{entry.subtitle}</p>
                  </div>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {formatDisplayDate(entry.date)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Einsatzarten</CardTitle>
            <CardDescription>Die fünf häufigsten.</CardDescription>
          </CardHeader>
          <CardContent>
            <Ranking entries={overview.byArt} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Einsatzorte</CardTitle>
            <CardDescription>Einsätze je Ort.</CardDescription>
          </CardHeader>
          <CardContent>
            <Ranking entries={overview.byOrt} />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
