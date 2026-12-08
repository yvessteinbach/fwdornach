"use client";

import { useState } from "react";

import { EditDialog } from "@/components/edit-dialog";

type DeleteDialogProps = {
  title: string;
  /** Name des Eintrags, der gelöscht wird. */
  name: string;
  url: string;
  onClose: () => void;
  onDeleted: () => void;
};

/**
 * Eigene Rückfrage statt window.confirm: eingebettete Browser unterdrücken diesen Dialog,
 * dann passiert beim Löschen gar nichts.
 */
export function DeleteDialog({ title, name, url, onClose, onDeleted }: DeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const remove = async () => {
    setError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(url, { method: "DELETE" });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(result?.error ?? "Der Eintrag konnte nicht gelöscht werden.");
        return;
      }

      onDeleted();
    } catch {
      setError("Der Eintrag konnte nicht gelöscht werden.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <EditDialog
      title={title}
      saveLabel="Löschen"
      destructive
      error={error}
      isSaving={isDeleting}
      onClose={onClose}
      onSave={remove}
    >
      <p className="text-sm text-muted-foreground">
        Soll <strong className="text-foreground">{name}</strong> wirklich gelöscht werden? Das
        lässt sich nicht rückgängig machen.
      </p>
    </EditDialog>
  );
}
