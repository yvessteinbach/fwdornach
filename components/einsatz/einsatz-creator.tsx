"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { BackgroundPicker } from "@/components/background-picker";
import { CreatorLayout } from "@/components/creator-layout";
import { EinsatzFields } from "@/components/einsatz/einsatz-fields";
import { usePoster } from "@/hooks/use-poster";
import { downloadImage } from "@/lib/dashboard-format";
import type { EinsatzPosterData } from "@/lib/poster";

const EMPTY: EinsatzPosterData = {
  einsatznummer: "",
  einsatzart: "",
  einsatzort: "",
  datum: "",
  uhrzeit: "",
  einsatztrupp: "",
};

export default function EinsatzCreator({ nextNumber }: { nextNumber: string }) {
  const router = useRouter();
  const [data, setData] = useState<EinsatzPosterData>({ ...EMPTY, einsatznummer: nextNumber });
  const [background, setBackground] = useState<string | null>("/kowa.png");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { canvasRef, isReady, toDataUrl } = usePoster({ type: "einsatz", data }, background);

  const save = async () => {
    const imageUrl = toDataUrl();
    if (!imageUrl) return;

    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/einsaetze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, hintergrund: background, imageUrl }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setErrorMessage(result?.error ?? "Speichern fehlgeschlagen.");
        return;
      }

      downloadImage(imageUrl, "einsatz_bericht.png");
      router.push("/dashboard/einsatz");
      router.refresh();
    } catch {
      setErrorMessage("Speichern fehlgeschlagen. Bitte erneut versuchen.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CreatorLayout
      canvasRef={canvasRef}
      error={errorMessage}
      isSaving={isSaving}
      isReady={isReady}
      onSave={save}
      fields={
        <EinsatzFields
          value={data}
          onChange={(field, value) => setData((current) => ({ ...current, [field]: value }))}
        />
      }
      backgroundTitle="Hintergrund"
      backgroundPicker={
        <BackgroundPicker
          showPresets
          value={background}
          onChange={setBackground}
          onError={setErrorMessage}
        />
      }
    />
  );
}
