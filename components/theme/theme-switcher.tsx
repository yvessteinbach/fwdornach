"use client"

import { useEffect, useState } from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

const THEMES = [
  { value: "light", label: "Hell", icon: Sun },
  { value: "dark", label: "Dunkel", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Das gespeicherte Theme ist erst im Browser bekannt.
  useEffect(() => setMounted(true), [])

  return (
    <div role="radiogroup" aria-label="Farbschema" className="grid grid-cols-3 gap-3">
      {THEMES.map(({ value, label, icon: Icon }) => {
        const isActive = mounted && theme === value

        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => setTheme(value)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium outline-none transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              isActive && "border-primary bg-primary/10 hover:bg-primary/10"
            )}
          >
            <Icon className={cn("size-5", isActive && "text-primary")} />
            {label}
          </button>
        )
      })}
    </div>
  )
}
