"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimePicker } from "@/components/ui/time-picker";
import { formatEinsatznummer } from "@/lib/einsatznummer";
import { EINSATZARTEN, EINSATZORTE } from "@/lib/options";
import type { EinsatzPosterData } from "@/lib/poster";

// Ältere Einträge können Werte haben, die nicht (mehr) in der Liste stehen.
function withCurrent(options: readonly string[], current: string) {
  return !current || options.includes(current) ? options : [current, ...options];
}

type EinsatzFieldsProps = {
  value: EinsatzPosterData;
  onChange: (field: keyof EinsatzPosterData, value: string) => void;
};

export function EinsatzFields({ value, onChange }: EinsatzFieldsProps) {
  const select = (
    field: "einsatzart" | "einsatzort",
    label: string,
    options: readonly string[]
  ) => (
    <div className="grid content-start gap-2">
      <Label htmlFor={field}>{label}</Label>
      <Select value={value[field]} onValueChange={(next) => onChange(field, next)}>
        <SelectTrigger id={field} className="w-full">
          <SelectValue placeholder={`${label} wählen`} />
        </SelectTrigger>
        <SelectContent>
          {withCurrent(options, value[field]).map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid content-start gap-2">
        <Label htmlFor="einsatznummer">Einsatznummer</Label>
        <Input
          id="einsatznummer"
          placeholder="z. B. 01"
          value={value.einsatznummer}
          onChange={(event) => onChange("einsatznummer", event.target.value)}
          onBlur={() => onChange("einsatznummer", formatEinsatznummer(value.einsatznummer))}
          required
        />
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="einsatztrupp">Einsatztrupp</Label>
        <Input
          id="einsatztrupp"
          placeholder="z. B. Pikett Nord"
          value={value.einsatztrupp}
          onChange={(event) => onChange("einsatztrupp", event.target.value)}
          required
        />
      </div>
      {select("einsatzart", "Einsatzart", EINSATZARTEN)}
      {select("einsatzort", "Einsatzort", EINSATZORTE)}
      <div className="grid content-start gap-2">
        <Label htmlFor="datum">Datum</Label>
        <DatePicker id="datum" value={value.datum} onChange={(next) => onChange("datum", next)} />
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="uhrzeit">Uhrzeit</Label>
        <TimePicker id="uhrzeit" value={value.uhrzeit} onChange={(next) => onChange("uhrzeit", next)} />
      </div>
    </div>
  );
}
