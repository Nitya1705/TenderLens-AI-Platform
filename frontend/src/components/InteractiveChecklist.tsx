import { CheckSquare, Square, Award, FileCheck2 } from "lucide-react";
import type { TenderAnalysis } from "../types/tender";

interface Props {
  analysis: TenderAnalysis;
  onToggle: (itemType: "eligibility" | "document", itemId: string, checked: boolean) => void;
}

export function InteractiveChecklist({ analysis, onToggle }: Props) {
  const eligTotal = analysis.eligibility_criteria.length;
  const eligMet = analysis.eligibility_criteria.filter((e) => e.met).length;
  const eligPct = eligTotal > 0 ? Math.round((eligMet / eligTotal) * 100) : 0;

  const docsTotal = analysis.required_documents.length;
  const docsReady = analysis.required_documents.filter((d) => d.ready).length;
  const docsPct = docsTotal > 0 ? Math.round((docsReady / docsTotal) * 100) : 0;

  const overallPct = Math.round(((eligMet + docsReady) / Math.max(1, eligTotal + docsTotal)) * 100);

  return (
    <div className="space-y-4">
      {/* Live Readiness Meter */}
      <div className="tl-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="text-sm font-bold">Interactive Bid Readiness Simulator</h3>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Check off requirements your company meets and documents you have prepared
            </p>
          </div>
          <div className="text-right">
            <span
              className="text-lg font-extrabold font-mono-num"
              style={{
                color:
                  overallPct === 100
                    ? "var(--success)"
                    : overallPct >= 50
                    ? "var(--accent)"
                    : "var(--warning)",
              }}
            >
              {overallPct}% Ready
            </span>
          </div>
        </div>
        <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-subtle)" }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${overallPct}%`,
              backgroundColor: overallPct === 100 ? "var(--success)" : "var(--accent)",
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Question 5: Eligibility Requirements */}
        <div className="tl-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-bold">Eligibility Requirements</h3>
            </div>
            <span className="text-xs font-mono-num font-bold" style={{ color: "var(--accent)" }}>
              {eligMet}/{eligTotal} ({eligPct}%)
            </span>
          </div>

          <div className="space-y-2">
            {analysis.eligibility_criteria.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggle("eligibility", item.id, !item.met)}
                className="w-full text-left p-3 rounded-2xl border transition flex items-start gap-3 cursor-pointer"
                style={{
                  backgroundColor: item.met ? "var(--success-soft)" : "var(--bg-subtle)",
                  borderColor: item.met ? "var(--success)" : "var(--border-subtle)",
                }}
              >
                {item.met ? (
                  <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
                ) : (
                  <Square className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold">{item.title}</span>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {item.detail}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Question 6: Required Documents */}
        <div className="tl-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-bold">Documents to Submit</h3>
            </div>
            <span className="text-xs font-mono-num font-bold" style={{ color: "var(--accent)" }}>
              {docsReady}/{docsTotal} ({docsPct}%)
            </span>
          </div>

          <div className="space-y-2">
            {analysis.required_documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onToggle("document", doc.id, !doc.ready)}
                className="w-full text-left p-3 rounded-2xl border transition flex items-start gap-3 cursor-pointer"
                style={{
                  backgroundColor: doc.ready ? "var(--success-soft)" : "var(--bg-subtle)",
                  borderColor: doc.ready ? "var(--success)" : "var(--border-subtle)",
                }}
              >
                {doc.ready ? (
                  <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
                ) : (
                  <Square className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-bold ${doc.ready ? "line-through opacity-80" : ""}`}>
                      {doc.name}
                    </span>
                    {doc.mandatory && (
                      <span
                        className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: "var(--danger-soft)",
                          color: "var(--danger)",
                        }}
                      >
                        Mandatory
                      </span>
                    )}
                  </div>
                  {doc.notes && (
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {doc.notes}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
