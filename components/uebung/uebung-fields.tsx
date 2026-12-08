"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { UebungPosterData } from "@/lib/poster";

type UebungFieldsProps = {
  value: UebungPosterData;
  onChange: (field: keyof UebungPosterData, value: string) => void;
};

export function UebungFields({ value, onChange }: UebungFieldsProps) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="titel">Übungstitel</Label>
        <Textarea
          id="titel"
          placeholder="Übungstitel eingeben (max. 4 Zeilen im Bild)"
          value={value.impressionenText}
          onChange={(event) => onChange("impressionenText", event.target.value)}
          rows={3}
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="datum">Datum</Label>
        <DatePicker id="datum" value={value.datum} onChange={(next) => onChange("datum", next)} />
      </div>
    </div>
  );
}
