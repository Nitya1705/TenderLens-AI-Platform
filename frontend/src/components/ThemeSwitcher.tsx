import { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { THEMES, type ThemeId } from "../lib/themes";

interface Props {
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
}

export function ThemeSwitcher({ currentTheme, onSelectTheme }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeMeta = THEMES.find((t) => t.id === currentTheme) ?? THEMES[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer"
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-primary)",
        }}
        title="Switch interactive workspace theme"
      >
        <Palette className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
        <span className="hidden sm:inline">{activeMeta.name}</span>
        <span className="flex items-center -space-x-1">
          {activeMeta.swatches.map((hex, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full border border-white/50"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-72 rounded-2xl p-2 z-50 border shadow-2xl"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Interactive Workspace Themes
          </div>
          <div className="space-y-1 mt-1">
            {THEMES.map((theme) => {
              const selected = theme.id === currentTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(theme.id);
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? "var(--accent-soft)" : "transparent",
                    color: "var(--text-primary)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5 p-1 rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
                      {theme.swatches.map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div>
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        {theme.name}
                        <span
                          className="text-[10px] px-1.5 py-0.2 rounded-full"
                          style={{
                            backgroundColor: "var(--bg-subtle)",
                            color: "var(--text-muted)",
                          }}
                        >
                          {theme.isDark ? "Dark" : "Light"}
                        </span>
                      </div>
                      <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {theme.tagline}
                      </div>
                    </div>
                  </div>
                  {selected && <Check className="w-4 h-4 shrink-0" style={{ color: "var(--accent)" }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
