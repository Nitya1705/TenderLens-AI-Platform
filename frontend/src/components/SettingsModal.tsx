import { useState } from "react";
import { X, KeyRound, Database, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { api, getStoredAiConfig, saveStoredAiConfig } from "../lib/api";
import type { HealthStatus } from "../types/tender";

interface Props {
  open: boolean;
  health: HealthStatus | null;
  onClose: () => void;
  onSaved: () => void;
}

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash",
];

export function SettingsModal({ open, health, onClose, onSaved }: Props) {
  const stored = getStoredAiConfig();
  const [apiKey, setApiKey] = useState(stored.apiKey);
  const [model, setModel] = useState(stored.model);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, message: "Enter a Gemini API key to test." });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.testGeminiKey(apiKey, model);
      setTestResult(res);
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "Test failed",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    saveStoredAiConfig(apiKey, model);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div
        className="w-full max-w-lg rounded-3xl p-6 border shadow-2xl space-y-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-primary)",
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5" style={{ color: "var(--accent)" }} />
            <h2 className="text-base font-extrabold">AI & Database Configuration</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: "var(--bg-subtle)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Database Status Card */}
        <div
          className="rounded-2xl p-3.5 border space-y-1.5 text-xs"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-center justify-between font-semibold">
            <span className="flex items-center gap-1.5">
              <Database className="w-4 h-4" style={{ color: "var(--accent)" }} />
              Active Storage Engine
            </span>
            <span
              className="uppercase font-mono-num px-2 py-0.5 rounded-full text-[10px]"
              style={{
                backgroundColor:
                  health?.database_dialect === "postgresql"
                    ? "var(--success-soft)"
                    : "var(--warning-soft)",
                color:
                  health?.database_dialect === "postgresql"
                    ? "var(--success)"
                    : "var(--warning)",
              }}
            >
              {health?.database_dialect || "unknown"}
            </span>
          </div>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {health?.database_dialect === "postgresql"
              ? "Connected directly to PostgreSQL."
              : "Using local SQLite dev fallback. Update DATABASE_URL in .env to connect PostgreSQL."}
          </p>
        </div>

        {/* Gemini API Key Form */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold mb-1.5">
              Google Gemini API Key (Optional Override)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... (leave blank to use backend .env or Heuristic Mode)"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
              Stored locally in your browser and sent via request header for live Gemini extraction & chat.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Gemini Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {testResult && (
            <div
              className="px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2"
              style={{
                backgroundColor: testResult.ok ? "var(--success-soft)" : "var(--danger-soft)",
                color: testResult.ok ? "var(--success)" : "var(--danger)",
              }}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Test Gemini Key
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ color: "var(--text-muted)" }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-contrast)",
              }}
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
