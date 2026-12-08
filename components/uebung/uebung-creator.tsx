"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { BackgroundPicker } from "@/components/background-picker";
import { CreatorLayout } from "@/components/creator-layout";
import { UebungFields } from "@/components/uebung/uebung-fields";
import { usePoster } from "@/hooks/use-poster";
import { downloadImage } from "@/lib/dashboard-format";
import type { UebungPosterData } from "@/lib/poster";

const EMPTY: UebungPosterData = { impressionenText: "", datum: "" };

export default function UebungCreator() {
  const router = useRouter();
  const [data, setData] = useState(EMPTY);
  const [background, setBackground] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { canvasRef, isReady, toDataUrl } = usePoster({ type: "uebung", data }, background);

  const save = async () => {
    const imageUrl = toDataUrl();
    if (!imageUrl) return;

    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/uebungen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, hintergrund: background, imageUrl }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setErrorMessage(result?.error ?? "Speichern fehlgeschlagen.");
        return;
      }

      downloadImage(imageUrl, "uebung_impressionen.png");
      router.push("/dashboard/uebung");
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
        <UebungFields
          value={data}
          onChange={(field, value) => setData((current) => ({ ...current, [field]: value }))}
        />
      }
      backgroundTitle="Hintergrundfoto"
      backgroundPicker={
        <BackgroundPicker
          value={background}
          onChange={setBackground}
          onError={setErrorMessage}
        />
      }
    />
  );
}
