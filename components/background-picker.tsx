"use client";

import { ImagePlus } from "lucide-react";

import { HINTERGRUENDE } from "@/lib/options";
import { readPhoto } from "@/lib/image";
import { cn } from "@/lib/utils";

const tileClass =
  "group relative flex aspect-[4/3] flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 text-xs font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50";

function Tile({
  label,
  image,
  selected,
  onClick,
}: {
  label: string;
  image: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(tileClass, selected ? "border-primary" : "border-transparent hover:border-border")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 truncate px-1 py-0.5 text-white",
          selected ? "bg-primary" : "bg-black/60"
        )}
      >
        {label}
      </span>
    </button>
  );
}

type BackgroundPickerProps = {
  /** Gewählter Hintergrund: Vorlage, eigenes Foto oder null. */
  value: string | null;
  onChange: (value: string | null) => void;
  onError: (message: string) => void;
  showPresets?: boolean;
  /** Beim Bearbeiten: Kachel, um das gespeicherte Bild zu behalten. */
  currentImage?: string | null;
};

export function BackgroundPicker({
  value,
  onChange,
  onError,
  showPresets = false,
  currentImage,
}: BackgroundPickerProps) {
  const photo = value?.startsWith("data:") ? value : null;

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      onChange(await readPhoto(file));
    } catch {
      onError("Dieses Bild konnte nicht gelesen werden.");
    }
  };

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {currentImage ? (
        <Tile label="Bisheriges Bild" image={currentImage} selected={value === null} onClick={() => onChange(null)} />
      ) : null}

      {showPresets
        ? HINTERGRUENDE.map((preset) => (
            <Tile
              key={preset.value}
              label={preset.label}
              image={preset.value}
              selected={value === preset.value}
              onClick={() => onChange(preset.value)}
            />
          ))
        : null}

      {photo ? <Tile label="Eigenes Foto" image={photo} selected onClick={() => onChange(photo)} /> : null}

      <label
        className={cn(
          tileClass,
          "cursor-pointer border-dashed text-muted-foreground hover:border-primary hover:text-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
        )}
      >
        <ImagePlus className="size-5" />
        {photo ? "Anderes Foto" : "Foto wählen"}
        <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} />
      </label>
    </div>
  );
}
