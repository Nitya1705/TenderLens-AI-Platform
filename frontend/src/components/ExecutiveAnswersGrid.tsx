import { useState } from "react";
import {
  Briefcase,
  IndianRupee,
  ShieldCheck,
  CalendarClock,
  Sparkles,
  RefreshCw,
  Download,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import type { TenderDetail } from "../types/tender";

interface Props {
  tender: TenderDetail;
  isReanalyzing: boolean;
  onReanalyze: () => void;
}

function getScoreColors(score: number) {
  if (score >= 75) return { bg: "var(--success-soft)", fg: "var(--success)" };
  if (score >= 60) return { bg: "var(--warning-soft)", fg: "var(--warning)" };
  return { bg: "var(--danger-soft)", fg: "var(--danger)" };
}

export function ExecutiveAnswersGrid({ tender, isReanalyzing, onReanalyze }: Props) {
  const [plainEnglishMode, setPlainEnglishMode] = useState(true);
  const analysis = tender.analysis;
  if (!analysis) return null;

  const scoreColors = getScoreColors(analysis.go_no_go_score);

  const exportBriefMarkdown = () => {
    const lines = [
      `# TenderLens AI — Bid Decision Brief`,
      `**Tender:** ${tender.title}`,
      `**Authority:** ${tender.issuing_authority || "N/A"}`,
      `**Reference:** ${tender.reference_number || "N/A"}`,
      `**Verdict:** ${analysis.go_no_go_verdict} (${analysis.go_no_go_score}/100)`,
      ``,
      `## 1. Work Offered`,
      analysis.work_summary,
      ``,
      `## 2. Commercials & Deadlines`,
      `- **Estimated Value:** ${analysis.estimated_value}`,
      `- **EMD Required:** ${analysis.emd_amount} (${analysis.emd_exemption_notes})`,
      `- **Submission Deadline:** ${analysis.submission_deadline}`,
      `- **Pre-Bid Date:** ${analysis.pre_bid_date || "N/A"}`,
      `- **Payment Terms:** ${analysis.payment_terms}`,
      ``,
      `## 3. Eligibility Criteria`,
      ...analysis.eligibility_criteria.map(
        (e) => `- [${e.met ? "x" : " "}] **${e.title}** (${e.category}): ${e.detail}`
      ),
      ``,
      `## 4. Required Documents`,
      ...analysis.required_documents.map(
        (d) => `- [${d.ready ? "x" : " "}] **${d.name}** — ${d.notes}`
      ),
      ``,
      `## 5. Risks & Disqualification Triggers`,
      ...analysis.risk_flags.map(
        (r) => `- **[${r.severity.toUpperCase()}] ${r.title}** (${r.clause_reference}): ${r.explanation} _Mitigation:_ ${r.mitigation}`
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tender.filename.replace(/\.pdf$/i, "")}_decision_brief.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner + Go/No-Go Score */}
      <div className="tl-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                {tender.category || "Procurement"}
              </span>
              {tender.reference_number && (
                <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full tl-subtle">
                  {tender.reference_number}
                </span>
              )}
              <span className="text-[11px] px-2.5 py-0.5 rounded-full tl-subtle">
                {tender.page_count} pages • {tender.ai_provider === "gemini" ? "Gemini AI" : tender.ai_provider === "sample-curated" ? "Curated Sample" : "Heuristic Engine"}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
              {tender.title}
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
              Issued by <strong style={{ color: "var(--text-secondary)" }}>{tender.issuing_authority || "Procurement Authority"}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className="rounded-2xl px-4 py-3 border flex items-center gap-3.5"
              style={{
                backgroundColor: scoreColors.bg,
                borderColor: "transparent",
              }}
            >
              <div className="text-center">
                <div className="text-2xl font-extrabold font-mono-num leading-none" style={{ color: scoreColors.fg }}>
                  {analysis.go_no_go_score}
                </div>
                <div className="text-[10px] font-bold uppercase opacity-75" style={{ color: scoreColors.fg }}>
                  / 100
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider opacity-80" style={{ color: scoreColors.fg }}>
                  AI Bid Verdict
                </div>
                <div className="text-sm font-extrabold" style={{ color: scoreColors.fg }}>
                  {analysis.go_no_go_verdict}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReanalyze}
                disabled={isReanalyzing}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
                title="Re-analyze document using your current Gemini AI settings"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? "animate-spin" : ""}`} />
                <span>Re-Analyze</span>
              </button>
              <button
                type="button"
                onClick={exportBriefMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-contrast)",
                }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Brief</span>
              </button>
            </div>
          </div>
        </div>

        {analysis.decision_rationale && (
          <div
            className="mt-4 px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed flex items-start gap-2.5"
            style={{
              backgroundColor: "var(--bg-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
            <span>{analysis.decision_rationale}</span>
          </div>
        )}
      </div>

      {/* 4 Core KPI Answer Cards (Value, EMD, Deadline, Payment/Duration) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="tl-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            <span>Estimated Project Value</span>
            <IndianRupee className="w-4 h-4" style={{ color: "var(--accent)" }} />
          </div>
          <div className="text-lg font-extrabold font-mono-num" style={{ color: "var(--text-primary)" }}>
            {analysis.estimated_value}
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Duration: {analysis.completion_period || "Not specified"}
          </div>
        </div>

        <div className="tl-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            <span>EMD Required</span>
            <ShieldCheck className="w-4 h-4" style={{ color: "var(--warning)" }} />
          </div>
          <div className="text-base font-extrabold font-mono-num leading-snug" style={{ color: "var(--text-primary)" }}>
            {analysis.emd_amount}
          </div>
          <div className="text-[11px] line-clamp-2" style={{ color: "var(--text-muted)" }}>
            {analysis.emd_exemption_notes}
          </div>
        </div>

        <div className="tl-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            <span>Bid Submission Deadline</span>
            <CalendarClock className="w-4 h-4" style={{ color: "var(--danger)" }} />
          </div>
          <div className="text-base font-extrabold leading-snug" style={{ color: "var(--text-primary)" }}>
            {analysis.submission_deadline}
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Pre-Bid: {analysis.pre_bid_date || "Not specified"}
          </div>
        </div>

        <div className="tl-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            <span>Payment & Validity</span>
            <CreditCard className="w-4 h-4" style={{ color: "var(--success)" }} />
          </div>
          <div className="text-xs font-semibold leading-relaxed line-clamp-2" style={{ color: "var(--text-primary)" }}>
            {analysis.payment_terms}
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Bid Validity: {analysis.bid_validity_days || "Not specified"}
          </div>
        </div>
      </div>

      {/* Question 1: What work is being offered? */}
      <div className="tl-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold">What Work Is Being Offered?</h2>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Switch between executive plain-English explanation and formal scope summary
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-xl tl-subtle">
            <button
              type="button"
              onClick={() => setPlainEnglishMode(true)}
              className="px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: plainEnglishMode ? "var(--accent)" : "transparent",
                color: plainEnglishMode ? "var(--accent-contrast)" : "var(--text-muted)",
              }}
            >
              Plain English
            </button>
            <button
              type="button"
              onClick={() => setPlainEnglishMode(false)}
              className="px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: !plainEnglishMode ? "var(--accent)" : "transparent",
                color: !plainEnglishMode ? "var(--accent-contrast)" : "var(--text-muted)",
              }}
            >
              Formal Scope
            </button>
          </div>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {plainEnglishMode && analysis.plain_english_brief
            ? analysis.plain_english_brief
            : analysis.work_summary}
        </p>

        {analysis.scope_highlights.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {analysis.scope_highlights.map((bullet, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
