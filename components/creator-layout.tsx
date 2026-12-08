"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/poster";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

type CreatorLayoutProps = {
  fields: React.ReactNode;
  backgroundTitle: string;
  backgroundPicker: React.ReactNode;
  canvasRef: (canvas: HTMLCanvasElement | null) => void;
  error: string;
  isSaving: boolean;
  isReady: boolean;
  onSave: () => void;
};

/** Formular links, grosse Vorschau rechts, die beim Scrollen stehen bleibt. */
export function CreatorLayout({
  fields,
  backgroundTitle,
  backgroundPicker,
  canvasRef,
  error,
  isSaving,
  isReady,
  onSave,
}: CreatorLayoutProps) {
  return (
    <form
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="space-y-4">
        <Section title="Angaben">{fields}</Section>
        <Section title={backgroundTitle}>{backgroundPicker}</Section>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isSaving || !isReady}>
          <Download />
          {isSaving ? "Speichern..." : "Exportieren und Speichern"}
        </Button>
      </div>

      <div className="rounded-2xl border bg-muted/40 p-4 lg:sticky lg:top-4">
        <canvas
          ref={canvasRef}
          width={POSTER_WIDTH}
          height={POSTER_HEIGHT}
          aria-label="Vorschau"
          // Höhe an das Fenster anpassen, damit das ganze Bild sichtbar bleibt.
          style={{ width: "min(100%, calc((100dvh - 6rem) * 0.84375))" }}
          className="mx-auto block h-auto rounded-xl shadow-xl"
        />
      </div>
    </form>
  );
}
