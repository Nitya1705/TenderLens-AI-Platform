import { useEffect, useState, useCallback } from "react";
import { LayoutGrid, CheckSquare, ShieldAlert, MessageSquareText } from "lucide-react";
import { api } from "./lib/api";
import { applyTheme, getSavedTheme, type ThemeId } from "./lib/themes";
import type {
  HealthStatus,
  SampleTenderOption,
  TenderDetail,
  TenderSummary,
} from "./types/tender";
import { Navbar } from "./components/Navbar";
import { TenderSidebar } from "./components/TenderSidebar";
import { UploadZone } from "./components/UploadZone";
import { ExecutiveAnswersGrid } from "./components/ExecutiveAnswersGrid";
import { InteractiveChecklist } from "./components/InteractiveChecklist";
import { RiskRadar } from "./components/RiskRadar";
import { TenderChatCopilot } from "./components/TenderChatCopilot";
import { CompareView } from "./components/CompareView";
import { SettingsModal } from "./components/SettingsModal";

type ActiveTab = "overview" | "checklist" | "risks" | "copilot";

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(() => getSavedTheme());
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [samples, setSamples] = useState<SampleTenderOption[]>([]);
  const [tenders, setTenders] = useState<TenderSummary[]>([]);
  const [selectedTender, setSelectedTender] = useState<TenderDetail | null>(null);
  const [showUploadView, setShowUploadView] = useState(true);
  const [compareMode, setCompareMode] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const refreshHealthAndLists = useCallback(async () => {
    try {
      const [h, s, t] = await Promise.all([
        api.getHealth(),
        api.listSamples(),
        api.listTenders(),
      ]);
      setHealth(h);
      setSamples(s);
      setTenders(t);
      if (t.length > 0 && !selectedTender && showUploadView) {
        const first = await api.getTender(t[0].id);
        setSelectedTender(first);
        setShowUploadView(false);
      }
    } catch (err) {
      console.error("Failed to initialize TenderLens AI:", err);
    }
  }, [selectedTender, showUploadView]);

  useEffect(() => {
    refreshHealthAndLists();
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectTender = async (id: number) => {
    try {
      const detail = await api.getTender(id);
      setSelectedTender(detail);
      setShowUploadView(false);
      setCompareMode(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const detail = await api.uploadTenderPdf(file);
      setSelectedTender(detail);
      setShowUploadView(false);
      setCompareMode(false);
      setActiveTab("overview");
      const list = await api.listTenders();
      setTenders(list);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload PDF");
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadSample = async (sampleKey: string) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const detail = await api.loadSample(sampleKey);
      setSelectedTender(detail);
      setShowUploadView(false);
      setCompareMode(false);
      setActiveTab("overview");
      const list = await api.listTenders();
      setTenders(list);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to load sample tender");
    } finally {
      setIsUploading(false);
    }
  };

  const handleReanalyze = async () => {
    if (!selectedTender) return;
    setIsReanalyzing(true);
    try {
      const updated = await api.reanalyzeTender(selectedTender.id);
      setSelectedTender(updated);
      setTenders(await api.listTenders());
    } catch (err) {
      console.error(err);
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleToggleChecklist = async (
    itemType: "eligibility" | "document",
    itemId: string,
    checked: boolean
  ) => {
    if (!selectedTender) return;
    try {
      const updated = await api.toggleChecklist(selectedTender.id, itemType, itemId, checked);
      setSelectedTender(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendChat = async (question: string) => {
    if (!selectedTender) return;
    setIsChatting(true);
    try {
      const messages = await api.sendChat(selectedTender.id, question);
      setSelectedTender((prev) => (prev ? { ...prev, chat_messages: messages } : prev));
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatting(false);
    }
  };

  const handleDeleteTender = async (id: number) => {
    try {
      await api.deleteTender(id);
      const updatedList = await api.listTenders();
      setTenders(updatedList);
      if (selectedTender?.id === id) {
        if (updatedList.length > 0) {
          const next = await api.getTender(updatedList[0].id);
          setSelectedTender(next);
        } else {
          setSelectedTender(null);
          setShowUploadView(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "All 7 Answers", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { id: "checklist", label: "Readiness Checklist", icon: <CheckSquare className="w-3.5 h-3.5" /> },
    { id: "risks", label: "Risk Radar", icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: "copilot", label: "AI Copilot Q&A", icon: <MessageSquareText className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        health={health}
        currentTheme={theme}
        onSelectTheme={setTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        onNewUpload={() => {
          setCompareMode(false);
          setShowUploadView(true);
        }}
        compareMode={compareMode}
        onToggleCompare={() => setCompareMode((prev) => !prev)}
        tenderCount={tenders.length}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3">
            <TenderSidebar
              tenders={tenders}
              selectedId={showUploadView || compareMode ? null : selectedTender?.id ?? null}
              onSelect={handleSelectTender}
              onDelete={handleDeleteTender}
            />
          </div>

          <div className="lg:col-span-9 space-y-6">
            {compareMode ? (
              <CompareView tenders={tenders} onSelectTender={handleSelectTender} />
            ) : showUploadView || !selectedTender ? (
              <UploadZone
                samples={samples}
                isUploading={isUploading}
                uploadError={uploadError}
                onUploadFile={handleUploadFile}
                onLoadSample={handleLoadSample}
              />
            ) : (
              <div className="space-y-5">
                {/* Interactive Section Navigation */}
                <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl tl-card w-fit">
                  {tabs.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
                        style={{
                          backgroundColor: active ? "var(--accent)" : "transparent",
                          color: active ? "var(--accent-contrast)" : "var(--text-secondary)",
                        }}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTab === "overview" && selectedTender.analysis && (
                  <div className="space-y-6">
                    <ExecutiveAnswersGrid
                      tender={selectedTender}
                      isReanalyzing={isReanalyzing}
                      onReanalyze={handleReanalyze}
                    />
                    <InteractiveChecklist
                      analysis={selectedTender.analysis}
                      onToggle={handleToggleChecklist}
                    />
                    <RiskRadar risks={selectedTender.analysis.risk_flags} />
                    <TenderChatCopilot
                      messages={selectedTender.chat_messages}
                      suggestedQuestions={selectedTender.analysis.recommended_questions}
                      isSending={isChatting}
                      onSend={handleSendChat}
                    />
                  </div>
                )}

                {activeTab === "checklist" && selectedTender.analysis && (
                  <InteractiveChecklist
                    analysis={selectedTender.analysis}
                    onToggle={handleToggleChecklist}
                  />
                )}

                {activeTab === "risks" && selectedTender.analysis && (
                  <RiskRadar risks={selectedTender.analysis.risk_flags} />
                )}

                {activeTab === "copilot" && selectedTender.analysis && (
                  <TenderChatCopilot
                    messages={selectedTender.chat_messages}
                    suggestedQuestions={selectedTender.analysis.recommended_questions}
                    isSending={isChatting}
                    onSend={handleSendChat}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <SettingsModal
        open={settingsOpen}
        health={health}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => {
          api.getHealth().then(setHealth).catch(() => {});
        }}
      />
    </div>
  );
}
