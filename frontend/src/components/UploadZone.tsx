import { useState, useRef, useEffect } from "react";
import {
  UploadCloud,
  Sparkles,
  FileText,
  ArrowRight,
  ShieldAlert,
  IndianRupee,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { SampleTenderOption } from "../types/tender";

interface Props {
  samples: SampleTenderOption[];
  isUploading: boolean;
  uploadError: string | null;
  onUploadFile: (file: File) => void;
  onLoadSample: (key: string) => void;
}

const PIPELINE_STEPS = [
  "Extracting page-by-page PDF text",
  "Identifying Work Scope, Value & EMD",
  "Parsing Eligibility & Mandatory Documents",
  "Auditing Disqualification & Risk Clauses",
  "Scoring Bid Readiness & Go/No-Go Verdict",
];

export function UploadZone({
  samples,
  isUploading,
  uploadError,
  onUploadFile,
  onLoadSample,
}: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isUploading) {
      setActiveStep(0);
      return;
    }
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev < PIPELINE_STEPS.length - 1 ? prev + 1 : prev));
    }, 950);
    return () => clearInterval(timer);
  }, [isUploading]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    onUploadFile(file);
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className="tl-card rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden transition-all"
        style={{
          borderStyle: "dashed",
          borderWidth: "2px",
          borderColor: dragOver ? "var(--accent)" : "var(--border-subtle)",
          backgroundColor: dragOver ? "var(--accent-soft)" : "var(--bg-surface)",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {isUploading ? (
          <div className="max-w-md mx-auto py-4 space-y-5">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center animate-pulse-soft"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
              }}
            >
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Analyzing Tender Document with AI</h3>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Turning dense procurement legalese into an actionable bid brief...
              </p>
            </div>
            <div className="space-y-2 text-left">
              {PIPELINE_STEPS.map((label, idx) => {
                const done = idx < activeStep;
                const current = idx === activeStep;
                return (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all"
                    style={{
                      backgroundColor: current ? "var(--accent-soft)" : "var(--bg-subtle)",
                      color: done || current ? "var(--text-primary)" : "var(--text-muted)",
                    }}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--success)" }} />
                    ) : current ? (
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" style={{ color: "var(--accent)" }} />
                    ) : (
                      <span className="w-4 h-4 rounded-full border shrink-0" style={{ borderColor: "var(--border-subtle)" }} />
                    )}
                    <span className={current ? "font-semibold" : ""}>{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-xl mx-auto space-y-4">
            <div
              className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-sm"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
              }}
            >
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Drop any Tender / RFP PDF here
              </h2>
              <p className="text-sm mt-1.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                Instantly extract <strong>Work Scope</strong>, <strong>Project Value</strong>,{" "}
                <strong>EMD</strong>, <strong>Submission Deadlines</strong>,{" "}
                <strong>Eligibility Criteria</strong>, <strong>Document Checklists</strong>, and{" "}
                <strong>Disqualification Risks</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition cursor-pointer"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-contrast)",
                }}
              >
                <FileText className="w-4 h-4" />
                Choose Tender PDF
              </button>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                PDF up to 25 MB • Grounded page citations
              </span>
            </div>

            {uploadError && (
              <div
                className="mt-3 px-4 py-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-2"
                style={{
                  backgroundColor: "var(--danger-soft)",
                  color: "var(--danger)",
                }}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {samples.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Or Explore 1-Click Interactive Sample Tenders
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {samples.map((sample) => (
              <button
                key={sample.key}
                type="button"
                disabled={isUploading}
                onClick={() => onLoadSample(sample.key)}
                className="tl-card rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-3 disabled:opacity-50"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      {sample.category}
                    </span>
                    <span
                      className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          sample.go_no_go_score >= 75
                            ? "var(--success-soft)"
                            : "var(--warning-soft)",
                        color:
                          sample.go_no_go_score >= 75 ? "var(--success)" : "var(--warning)",
                      }}
                    >
                      {sample.go_no_go_score}/100
                    </span>
                  </div>
                  <h4 className="text-sm font-bold leading-snug line-clamp-2">
                    {sample.title}
                  </h4>
                  <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                    {sample.issuing_authority}
                  </p>
                </div>

                <div
                  className="pt-3 border-t flex items-center justify-between text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex items-center gap-1 font-mono-num font-semibold">
                    <IndianRupee className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                    <span>{sample.estimated_value.replace(/^INR\s*/i, "")}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--accent)" }}>
                    Analyze <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
