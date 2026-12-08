"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EditDialogProps = {
  title: string;
  error: string | null;
  isSaving: boolean;
  canSave?: boolean;
  /** Rechte Spalte; ohne Vorschau ist das Fenster schmal. */
  preview?: React.ReactNode;
  saveLabel?: string;
  destructive?: boolean;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode;
};

/** Schwebendes Fenster zum Bearbeiten eines Eintrags. */
export function EditDialog({
  title,
  error,
  isSaving,
  canSave = true,
  preview,
  saveLabel = "Speichern",
  destructive = false,
  onClose,
  onSave,
  children,
}: EditDialogProps) {
  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          // Ein Klick daneben soll keine Eingaben verwerfen.
          onInteractOutside={(event) => event.preventDefault()}
          className={cn(
            preview ? "max-w-4xl" : "max-w-md",
            "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-card p-6 text-card-foreground shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          )}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Schliessen">
                <X />
              </Button>
            </Dialog.Close>
          </div>

          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              onSave();
            }}
          >
            <div
              className={cn(
                "grid items-start gap-6",
                preview ? "md:grid-cols-[minmax(0,1fr)_18rem]" : null
              )}
            >
              <div className="grid gap-4">{children}</div>
              {preview ? (
                <div className="mx-auto w-full max-w-xs md:sticky md:top-0">{preview}</div>
              ) : null}
            </div>

            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                Abbrechen
              </Button>
              <Button
                type="submit"
                variant={destructive ? "destructive" : "default"}
                disabled={isSaving || !canSave}
              >
                {isSaving ? "Bitte warten..." : saveLabel}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
