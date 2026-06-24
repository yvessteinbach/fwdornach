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
import { formatDisplayDate, isRenderableImage } from "@/lib/dashboard-format";

type EinsatzItem = {
  id: number;
  einsatznummer: string;
  einsatzart: string;
  einsatzort: string;
  datum: string;
  uhrzeit: string;
  einsatztrupp: string;
  imageUrl: string;
};

type EinsatzFormState = Omit<EinsatzItem, "id" | "imageUrl">;

type Props = {
  initialEinsaetze: EinsatzItem[];
};

function getFormState(einsatz: EinsatzItem): EinsatzFormState {
  return {
    einsatznummer: einsatz.einsatznummer,
    einsatzart: einsatz.einsatzart,
    einsatzort: einsatz.einsatzort,
    datum: einsatz.datum,
    uhrzeit: einsatz.uhrzeit,
    einsatztrupp: einsatz.einsatztrupp,
  };
}

export function EinsatzListManager({ initialEinsaetze }: Props) {
  const router = useRouter();
  const [einsaetze, setEinsaetze] = useState(initialEinsaetze);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<EinsatzFormState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const beginEdit = (einsatz: EinsatzItem) => {
    setEditingId(einsatz.id);
    setFormState(getFormState(einsatz));
    setErrorMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormState(null);
    setErrorMessage(null);
  };

  const saveEinsatz = async (id: number) => {
    if (!formState) return;

    setErrorMessage(null);

    const response = await fetch(`/api/einsaetze/${id}`, {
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

    const updated = (await response.json()) as EinsatzItem;

    setEinsaetze((current) =>
      current.map((einsatz) => (einsatz.id === id ? updated : einsatz))
    );
    setEditingId(null);
    setFormState(null);
    startTransition(() => {
      router.refresh();
    });
  };

  const deleteEinsatz = async (einsatz: EinsatzItem) => {
    const confirmed = window.confirm(
      `Soll der Einsatz ${einsatz.einsatznummer} wirklich gelöscht werden?`
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage(null);

    const response = await fetch(`/api/einsaetze/${einsatz.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setErrorMessage("Der Eintrag konnte nicht gelöscht werden.");
      return;
    }

    setEinsaetze((current) => current.filter((item) => item.id !== einsatz.id));

    if (editingId === einsatz.id) {
      setEditingId(null);
      setFormState(null);
    }

    startTransition(() => {
      router.refresh();
    });
  };

  const exportEinsatz = (einsatz: EinsatzItem) => {
    if (!isRenderableImage(einsatz.imageUrl)) {
      setErrorMessage("Für diesen Eintrag ist kein exportierbares Bild vorhanden.");
      return;
    }

    const link = document.createElement("a");
    link.href = einsatz.imageUrl;
    link.download = `einsatz-${einsatz.einsatznummer}.png`;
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
        {einsaetze.map((einsatz) => {
          const isEditing = editingId === einsatz.id && formState;

          return (
            <Card key={einsatz.id} className="overflow-hidden py-0">
              {isRenderableImage(einsatz.imageUrl) ? (
                <Image
                  src={einsatz.imageUrl}
                  alt={`Einsatz ${einsatz.einsatznummer}`}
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
                <CardTitle>{einsatz.einsatzart}</CardTitle>
                <CardDescription>
                  Nr. {einsatz.einsatznummer} · {einsatz.einsatzort}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-6 text-sm">
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Datum:</span>{" "}
                    {formatDisplayDate(einsatz.datum)}
                  </p>
                  <p>
                    <span className="font-medium">Uhrzeit:</span> {einsatz.uhrzeit}
                  </p>
                  <p>
                    <span className="font-medium">Einsatztrupp:</span>{" "}
                    {einsatz.einsatztrupp}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={() => exportEinsatz(einsatz)}>
                    Exportieren
                  </Button>
                  <Button type="button" onClick={() => beginEdit(einsatz)}>
                    Bearbeiten
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => deleteEinsatz(einsatz)}
                  >
                    Löschen
                  </Button>
                </div>

                {isEditing ? (
                  <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                    <div className="space-y-2">
                      <Label htmlFor={`einsatznummer-${einsatz.id}`}>
                        Einsatznummer
                      </Label>
                      <Input
                        id={`einsatznummer-${einsatz.id}`}
                        value={formState.einsatznummer}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  einsatznummer: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`einsatzart-${einsatz.id}`}>
                        Einsatzart
                      </Label>
                      <Input
                        id={`einsatzart-${einsatz.id}`}
                        value={formState.einsatzart}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  einsatzart: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`einsatzort-${einsatz.id}`}>
                        Einsatzort
                      </Label>
                      <Input
                        id={`einsatzort-${einsatz.id}`}
                        value={formState.einsatzort}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  einsatzort: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`datum-${einsatz.id}`}>Datum</Label>
                      <Input
                        id={`datum-${einsatz.id}`}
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
                    <div className="space-y-2">
                      <Label htmlFor={`uhrzeit-${einsatz.id}`}>Uhrzeit</Label>
                      <Input
                        id={`uhrzeit-${einsatz.id}`}
                        type="time"
                        value={formState.uhrzeit}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  uhrzeit: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`einsatztrupp-${einsatz.id}`}>
                        Einsatztrupp
                      </Label>
                      <Input
                        id={`einsatztrupp-${einsatz.id}`}
                        value={formState.einsatztrupp}
                        onChange={(event) =>
                          setFormState((current) =>
                            current
                              ? {
                                  ...current,
                                  einsatztrupp: event.target.value,
                                }
                              : current
                          )
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        onClick={() => saveEinsatz(einsatz.id)}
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
