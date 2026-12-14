import { useState } from "react";
import { Search, FileText, Trash2, AlertTriangle, Clock } from "lucide-react";
import type { TenderSummary } from "../types/tender";

interface Props {
  tenders: TenderSummary[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TenderSidebar({ tenders, selectedId, onSelect, onDelete }: Props) {
  const [query, setQuery] = useState("");

  const filtered = tenders.filter((t) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      (t.issuing_authority || "").toLowerCase().includes(q) ||
      (t.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <aside className="tl-card rounded-2xl p-4 flex flex-col gap-3 h-fit lg:sticky lg:top-20">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Analyzed Tenders ({tenders.length})
        </h2>
      </div>

      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tenders or authority..."
          className="w-full pl-8 pr-3 py-2 rounded-xl text-xs border outline-none transition"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          {tenders.length === 0
            ? "Upload a tender PDF or load a sample to begin."
            : "No tenders match your filter."}
        </div>
      ) : (
        <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = item.id === selectedId;
            const score = item.go_no_go_score ?? 0;
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onSelect(item.id);
                }}
                className="group rounded-xl p-3 border transition cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--accent-soft)" : "var(--bg-subtle)",
                  borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <FileText className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-snug line-clamp-2">
                        {item.title}
                      </div>
                      <div className="text-[11px] truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {item.issuing_authority || item.filename}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg transition cursor-pointer"
                    style={{ color: "var(--danger)" }}
                    title="Delete tender"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className="font-mono-num font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor:
                        score >= 75
                          ? "var(--success-soft)"
                          : score >= 60
                          ? "var(--warning-soft)"
                          : "var(--danger-soft)",
                      color:
                        score >= 75
                          ? "var(--success)"
                          : score >= 60
                          ? "var(--warning)"
                          : "var(--danger)",
                    }}
                  >
                    Score {score}
                  </span>

                  <div className="flex items-center gap-2 truncate" style={{ color: "var(--text-muted)" }}>
                    {item.high_risk_count > 0 && (
                      <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: "var(--danger)" }}>
                        <AlertTriangle className="w-3 h-3" />
                        {item.high_risk_count}
                      </span>
                    )}
                    {item.submission_deadline && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[90px]">{item.submission_deadline.split(",")[0]}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
