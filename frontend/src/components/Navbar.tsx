import {
  FileSearch2,
  Sparkles,
  Database,
  Settings,
  GitCompareArrows,
  Plus,
} from "lucide-react";
import type { HealthStatus } from "../types/tender";
import type { ThemeId } from "../lib/themes";
import { ThemeSwitcher } from "./ThemeSwitcher";

interface Props {
  health: HealthStatus | null;
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onOpenSettings: () => void;
  onNewUpload: () => void;
  compareMode: boolean;
  onToggleCompare: () => void;
  tenderCount: number;
}

export function Navbar({
  health,
  currentTheme,
  onSelectTheme,
  onOpenSettings,
  onNewUpload,
  compareMode,
  onToggleCompare,
  tenderCount,
}: Props) {
  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-contrast)",
            }}
          >
            <FileSearch2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight truncate">
                TenderLens AI
              </span>
              <span
                className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                Procurement Copilot
              </span>
            </div>
            <p className="text-[11px] truncate hidden sm:block" style={{ color: "var(--text-muted)" }}>
              PDF Intelligence • Eligibility & Risk Audit • Bid/No-Bid Decision Support
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {health && (
            <div
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-medium border"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
              title={
                health.database_note
                  ? `Fallback active (${health.database_note})`
                  : `Connected to ${health.database_dialect}`
              }
            >
              <Database className="w-3.5 h-3.5" style={{ color: health.database_connected ? "var(--success)" : "var(--danger)" }} />
              <span className="uppercase font-mono-num">{health.database_dialect}</span>
              <span className="opacity-40">|</span>
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: health.gemini_configured ? "var(--success)" : "var(--warning)",
                }}
              />
              <span>{health.gemini_configured ? "Gemini Live" : "Heuristic Mode"}</span>
            </div>
          )}

          {tenderCount >= 2 && (
            <button
              type="button"
              onClick={onToggleCompare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer"
              style={{
                backgroundColor: compareMode ? "var(--accent)" : "var(--bg-subtle)",
                borderColor: compareMode ? "var(--accent)" : "var(--border-subtle)",
                color: compareMode ? "var(--accent-contrast)" : "var(--text-primary)",
              }}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{compareMode ? "Back to Brief" : "Compare Bids"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewUpload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-contrast)",
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Analyze PDF</span>
          </button>

          <ThemeSwitcher currentTheme={currentTheme} onSelectTheme={onSelectTheme} />

          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 rounded-xl border transition cursor-pointer"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
            title="Configure Gemini API key & view DB status"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
