"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

const monthFormatter = new Intl.DateTimeFormat("de-CH", { month: "long", year: "numeric" });
const dayFormatter = new Intl.DateTimeFormat("de-CH", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** Wert im Format JJJJ-MM-TT, ohne Verschiebung durch Zeitzonen. */
function toValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

function fromValue(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  return year && month && day ? new Date(year, month - 1, day) : null;
}

type DatePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
};

export function DatePicker({ id, value, onChange }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => fromValue(value) ?? new Date());
  const selected = fromValue(value);

  const year = view.getFullYear();
  const month = view.getMonth();
  // Die Woche beginnt am Montag.
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, index) => new Date(year, month, 1 - offset + index));
  const today = toValue(new Date());

  const shiftMonth = (amount: number) => setView(new Date(year, month + amount, 1));

  const pick = (date: Date) => {
    onChange(toValue(date));
    setOpen(false);
  };

  const navButton = (amount: number, label: string, Icon: typeof ChevronLeft) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8"
      aria-label={label}
      onClick={() => shiftMonth(amount)}
    >
      <Icon />
    </Button>
  );

  return (
    // modal: sonst lässt sich das Fenster innerhalb eines Dialogs nicht bedienen.
    <Popover
      modal
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setView(selected ?? new Date());
        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn("w-full justify-start font-normal", !selected && "text-muted-foreground")}
        >
          <CalendarDays className="text-primary" />
          {selected ? dayFormatter.format(selected) : "Datum wählen"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[19rem] rounded-2xl p-3 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex">
            {navButton(-12, "Voriges Jahr", ChevronsLeft)}
            {navButton(-1, "Voriger Monat", ChevronLeft)}
          </div>
          <p className="text-sm font-semibold" aria-live="polite">
            {monthFormatter.format(view)}
          </p>
          <div className="flex">
            {navButton(1, "Nächster Monat", ChevronRight)}
            {navButton(12, "Nächstes Jahr", ChevronsRight)}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="py-1 text-xs font-medium text-muted-foreground">
              {weekday}
            </span>
          ))}
          {days.map((date) => {
            const dateValue = toValue(date);
            const isSelected = dateValue === value;

            return (
              <button
                key={dateValue}
                type="button"
                aria-label={dayFormatter.format(date)}
                aria-pressed={isSelected}
                onClick={() => pick(date)}
                className={cn(
                  "mx-auto flex size-9 items-center justify-center rounded-lg text-sm tabular-nums outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  date.getMonth() !== month && "text-muted-foreground/50",
                  dateValue === today && "font-bold text-primary",
                  isSelected && "bg-primary text-primary-foreground hover:bg-primary"
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-3 w-full"
          onClick={() => pick(new Date())}
        >
          Heute
        </Button>
      </PopoverContent>
    </Popover>
  );
}
