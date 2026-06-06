import { useState, useRef, useEffect } from "react";
import { Palette, Check, ChevronDown } from "lucide-react";
import { useTheme } from "@/store/ui";

/**
 * Live theme switcher — swaps the entire palette instantly (no reload).
 * Sits at the top-left of the page in the gold-rate ticker bar.
 */
export function ThemeSwitcher() {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const active = themes.find((t) => t.id === theme) ?? themes[0];

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Change theme"
        className="flex items-center gap-1.5 text-ivory/70 hover:text-ivory transition-colors"
      >
        <Palette className="h-3.5 w-3.5" />
        {/* live swatch preview */}
        <span className="hidden sm:flex items-center gap-0.5">
          {active.swatch.map((c) => (
            <span
              key={c}
              className="h-2.5 w-2.5 rounded-full border border-white/20"
              style={{ background: c }}
            />
          ))}
        </span>
        <span className="text-[9px] uppercase tracking-[0.2em] hidden md:inline">
          {active.label}
        </span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-60 bg-card text-card-foreground border border-border shadow-luxe z-[80] py-2">
          <p className="px-4 py-2 text-[9px] uppercase tracking-[0.28em] text-muted-foreground">
            Choose a theme
          </p>
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTheme(t.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-secondary transition-colors ${theme === t.id ? "bg-secondary/60" : ""}`}
            >
              <span className="flex items-center gap-1 shrink-0">
                {t.swatch.map((c) => (
                  <span
                    key={c}
                    className="h-4 w-4 rounded-full border border-border"
                    style={{ background: c }}
                  />
                ))}
              </span>
              <span className="flex-1 text-sm">{t.label}</span>
              {theme === t.id && <Check className="h-4 w-4 text-primary shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
