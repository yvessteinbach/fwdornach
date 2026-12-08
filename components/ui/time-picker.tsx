"use client";

import { useState } from "react";
import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const pad = (value: number) => String(value).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, index) => pad(index));
const MINUTES = Array.from({ length: 60 }, (_, index) => pad(index));

// Setzt den gewählten Wert beim Öffnen in die Mitte der Spalte.
function centerInList(element: HTMLButtonElement | null) {
  const list = element?.parentElement;
  if (!element || !list) return;

  list.scrollTop = element.offsetTop - list.clientHeight / 2 + element.clientHeight / 2;
}

function Column({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex-1">
      <p className="mb-1 text-center text-xs font-medium text-muted-foreground">{label}</p>
      <div className="relative h-48 space-y-0.5 overflow-y-auto overscroll-contain px-1 [scrollbar-width:thin]">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`${label} ${option}`}
            aria-pressed={option === selected}
            ref={option === selected ? centerInList : undefined}
            onClick={() => onSelect(option)}
            className={cn(
              "block w-full rounded-lg py-1.5 text-center text-sm tabular-nums outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
              option === selected && "bg-primary text-primary-foreground hover:bg-primary"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

type TimePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
};

export function TimePicker({ id, value, onChange }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [hour = "", minute = ""] = value.split(":");

  const setNow = () => {
    const now = new Date();
    onChange(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    setOpen(false);
  };

  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn("w-full justify-start font-normal", !value && "text-muted-foreground")}
        >
          <Clock className="text-primary" />
          {value ? `${hour}:${minute} Uhr` : "Uhrzeit wählen"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 rounded-2xl p-3 shadow-xl">
        <div className="flex gap-2">
          <Column
            label="Stunde"
            options={HOURS}
            selected={hour}
            onSelect={(nextHour) => onChange(`${nextHour}:${minute || "00"}`)}
          />
          <Column
            label="Minute"
            options={MINUTES}
            selected={minute}
            onSelect={(nextMinute) => onChange(`${hour || "00"}:${nextMinute}`)}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={setNow}>
            Jetzt
          </Button>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            Fertig
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
