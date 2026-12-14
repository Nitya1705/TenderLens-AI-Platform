import { GitCompareArrows, ArrowRight } from "lucide-react";
import type { TenderSummary } from "../types/tender";

interface Props {
  tenders: TenderSummary[];
  onSelectTender: (id: number) => void;
}

export function CompareView({ tenders, onSelectTender }: Props) {
  const sorted = [...tenders].sort(
    (a, b) => (b.go_no_go_score ?? 0) - (a.go_no_go_score ?? 0)
  );

  return (
    <div className="tl-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
        >
          <GitCompareArrows className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold">Bid Opportunity Comparison Matrix</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Ranked by AI Go/No-Go Score to prioritize your team&apos;s bidding bandwidth
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
              <th className="py-3 pr-4 font-bold uppercase">Tender</th>
              <th className="py-3 px-3 font-bold uppercase">Score & Verdict</th>
              <th className="py-3 px-3 font-bold uppercase">Est. Value</th>
              <th className="py-3 px-3 font-bold uppercase">EMD</th>
              <th className="py-3 px-3 font-bold uppercase">Deadline</th>
              <th className="py-3 px-3 font-bold uppercase">High Risks</th>
              <th className="py-3 pl-3 font-bold uppercase text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => {
              const score = item.go_no_go_score ?? 0;
              return (
                <tr
                  key={item.id}
                  className="border-b last:border-none"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <td className="py-3.5 pr-4 max-w-xs">
                    <div className="font-bold line-clamp-2">{item.title}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {item.issuing_authority}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className="font-mono-num font-bold px-2.5 py-1 rounded-full"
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
                      {score}/100 • {item.go_no_go_verdict}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono-num font-semibold whitespace-nowrap">
                    {item.estimated_value || "N/A"}
                  </td>
                  <td className="py-3.5 px-3 font-mono-num max-w-[160px]">
                    {item.emd_amount || "N/A"}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {item.submission_deadline || "N/A"}
                  </td>
                  <td className="py-3.5 px-3 font-mono-num font-bold">
                    <span style={{ color: item.high_risk_count > 0 ? "var(--danger)" : "var(--success)" }}>
                      {item.high_risk_count}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectTender(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      Inspect <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
