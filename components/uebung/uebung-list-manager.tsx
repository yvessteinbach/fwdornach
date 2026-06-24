'use client';

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDisplayDate, isRenderableImage } from "@/lib/dashboard-format";

type UebungItem = {
  id: number;
  impressionenText: string;
  datum: string;
  imageUrl: string;
};

type UebungFormState = Omit<UebungItem, "id" | "imageUrl">;

type Props = {
  initialUebungen: UebungItem[];
};

function getFormState(uebung: UebungItem): UebungFormState {
  return {
    impressionenText: uebung.impressionenText,
    datum: uebung.datum,
  };
}

export function UebungListManager({ initialUebungen }: Props) {
  const router = useRouter();
  const [uebungen, setUebungen] = useState(initialUebungen);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<UebungFormState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const beginEdit = (uebung: UebungItem) => {
    setEditingId(uebung.id);
    setFormState(getFormState(uebung));
    setErrorMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormState(null);
    setErrorMessage(null);
  };

  const saveUebung = async (id: number) => {
    if (!formState) return;

    setErrorMessage(null);

    const response = await fetch(`/api/uebungen/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formState),
    });

    if (!response.ok) {
      setErrorMessage("Die Änderungen konnten nicht gespeichert werden.");
      return;
    }

    const updated = (await response.json()) as UebungItem;

    setUebungen((current) =>
      current.map((uebung) => (uebung.id === id ? updated : uebung))
    );
    setEditingId(null);
    setFormState(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const deleteUebung = async (uebung: UebungItem) => {
    const confirmed = window.confirm(
      `Soll die Übung "${uebung.impressionenText}" wirklich gelöscht werden?`
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage(null);

    const response = await fetch(`/api/uebungen/${uebung.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setErrorMessage("Der Eintrag konnte nicht gelöscht werden.");
      return;
    }

    setUebungen((current) => current.filter((item) => item.id !== uebung.id));

    if (editingId === uebung.id) {
      setEditingId(null);
      setFormState(null);
    }

    startTransition(() => {
      router.refresh();
    });
  };

  const exportUebung = (uebung: UebungItem) => {
    if (!isRenderableImage(uebung.imageUrl)) {
      setErrorMessage("Für diesen Eintrag ist kein exportierbares Bild vorhanden.");
      return;
    }

    const link = document.createElement("a");
    link.href = uebung.imageUrl;
    link.download = `uebung-${uebung.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {uebungen.map((uebung) => {
          const isEditing = editingId === uebung.id && formState;

          return (
            <Card key={uebung.id} className="overflow-hidden py-0">
              {isRenderableImage(uebung.imageUrl) ? (
                <Image
                  src={uebung.imageUrl}
                  alt={uebung.impressionenText}
                  className="h-56 w-full object-cover"
                  width={1080}
                  height={560}
                  unoptimized
                />
              ) : (
                <div className="flex h-56 items-center justify-center bg-muted text-sm text-muted-foreground">
                  Keine Vorschau für Seed-Daten
                </div>
              )}
              <CardHeader>
                <CardTitle>{uebung.impressionenText}</CardTitle>
                <CardDescription>
                  {formatDisplayDate(uebung.datum)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-6 text-sm">
                <p className="text-muted-foreground">
                  Lokal über Prisma gespeichert.
                </p>

                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={() => exportUebung(uebung)}>
                    Exportieren
                  </Button>
                  <Button type="button" onClick={() => beginEdit(uebung)}>
                    Bearbeiten
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => deleteUebung(uebung)}
                  >
                    Löschen
                  </Button>
                </div>

                {isEditing ? (
                  <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                    <div className="space-y-2">
                      <Label htmlFor={`impressionenText-${uebung.id}`}>
                        Übungstitel
                      </Label>
                      <Textarea
                        id={`impressionenText-${uebung.id}`}
                        value={formState.impressionenText}
                        rows={3}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  impressionenText: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`uebung-datum-${uebung.id}`}>
                        Datum
                      </Label>
                      <Input
                        id={`uebung-datum-${uebung.id}`}
                        type="date"
                        value={formState.datum}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  datum: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        onClick={() => saveUebung(uebung.id)}
                        disabled={isPending}
                      >
                        Speichern
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={cancelEdit}
                        disabled={isPending}
                      >
                        Abbrechen
                      </Button>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
