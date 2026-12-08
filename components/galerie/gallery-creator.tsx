"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { CreatorLayout } from "@/components/creator-layout";
import { downloadGallery } from "@/lib/gallery-download";

import { GalleryDetails, GalleryImages, useGallery } from "./gallery-editor";

export function GalleryCreator() {
  const router = useRouter();
  const gallery = useGallery({ titel: "", bilder: [] });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/galerien", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gallery.data),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setErrorMessage(result?.error ?? "Speichern fehlgeschlagen.");
        return;
      }

      await downloadGallery(gallery.data.titel, gallery.data.bilder);
      router.push("/dashboard/galerie");
      router.refresh();
    } catch {
      setErrorMessage("Speichern fehlgeschlagen. Bitte erneut versuchen.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CreatorLayout
      canvasRef={gallery.canvasRef}
      error={errorMessage}
      isSaving={isSaving}
      isReady={gallery.data.bilder.length > 0}
      onSave={save}
      fields={<GalleryDetails gallery={gallery} />}
      backgroundTitle="Bilder und Logo"
      backgroundPicker={<GalleryImages gallery={gallery} onError={setErrorMessage} />}
    />
  );
}
