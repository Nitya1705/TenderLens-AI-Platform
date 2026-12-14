import { useState } from "react";
import { ShieldAlert, Lightbulb } from "lucide-react";
import type { RiskFlagItem } from "../types/tender";

interface Props {
  risks: RiskFlagItem[];
}

export function RiskRadar({ risks }: Props) {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const filtered = filter === "all" ? risks : risks.filter((r) => r.severity === filter);

  const badgeStyle = (sev: RiskFlagItem["severity"]) => {
    if (sev === "high") return { bg: "var(--danger-soft)", fg: "var(--danger)" };
    if (sev === "medium") return { bg: "var(--warning-soft)", fg: "var(--warning)" };
    return { bg: "var(--accent-soft)", fg: "var(--accent)" };
  };

  return (
    <div className="tl-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "var(--danger-soft)", color: "var(--danger)" }}
          >
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold">
              What Could Make This Bid Risky or Disqualify You?
            </h2>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              AI-flagged penalty clauses, disqualification traps, and recommended mitigations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl tl-subtle">
          {(["all", "high", "medium", "low"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setFilter(lvl)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition cursor-pointer"
              style={{
                backgroundColor: filter === lvl ? "var(--accent)" : "transparent",
                color: filter === lvl ? "var(--accent-contrast)" : "var(--text-muted)",
              }}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          No {filter} severity risks detected.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((risk) => {
            const colors = badgeStyle(risk.severity);
            return (
              <div
                key={risk.id}
                className="rounded-2xl p-4 border space-y-2.5"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: colors.bg, color: colors.fg }}
                    >
                      {risk.severity} risk
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold">{risk.title}</h3>
                  </div>
                  <span
                    className="text-[11px] font-mono-num px-2 py-0.5 rounded-lg"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-muted)",
                    }}
                  >
                    {risk.clause_reference}
                  </span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {risk.explanation}
                </p>

                <div
                  className="flex items-start gap-2 px-3 py-2 rounded-xl text-xs"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-primary)",
                  }}
                >
                  <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
                  <span>
                    <strong>Mitigation:</strong> {risk.mitigation}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
