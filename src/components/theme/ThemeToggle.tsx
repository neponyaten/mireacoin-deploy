"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

const options = [
  { theme: "light", label: "Светлая тема", icon: Sun },
  { theme: "dark", label: "Тёмная тема", icon: Moon },
] as const;

export function ThemeToggle() {
  const theme = useUIStore((state) => state.theme);
  const hydrate = useUIStore((state) => state.hydrateTheme);
  const setTheme = useUIStore((state) => state.setTheme);
  useEffect(() => { hydrate(); }, [hydrate]);

  return (
    <div className="mc-theme-toggle" role="group" aria-label="Тема оформления">
      {options.map(({ theme: value, label, icon: Icon }) => (
        <button key={value} type="button" onClick={() => setTheme(value)} aria-pressed={theme === value} aria-label={label} title={label}>
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
