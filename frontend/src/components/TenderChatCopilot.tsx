import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Loader2, BookOpenCheck } from "lucide-react";
import type { ChatMessage } from "../types/tender";

interface Props {
  messages: ChatMessage[];
  suggestedQuestions: string[];
  isSending: boolean;
  onSend: (question: string) => void;
}

export function TenderChatCopilot({
  messages,
  suggestedQuestions,
  isSending,
  onSend,
}: Props) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    onSend(input.trim());
    setInput("");
  };

  return (
    <div className="tl-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
          >
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold">Ask TenderLens AI Copilot</h2>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Ask follow-up questions grounded directly in this tender document
            </p>
          </div>
        </div>
      </div>

      {suggestedQuestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isSending}
              onClick={() => onSend(q)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              <Sparkles className="w-3 h-3 shrink-0" style={{ color: "var(--accent)" }} />
              <span>{q}</span>
            </button>
          ))}
        </div>
      )}

      <div
        className="rounded-2xl p-4 space-y-3 max-h-80 overflow-y-auto border"
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {messages.length === 0 ? (
          <div className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            Ask about EMD exemptions, payment schedules, penalties, or technical qualification rules.
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-contrast)" }}
                  >
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed space-y-2"
                  style={{
                    backgroundColor: isUser ? "var(--accent)" : "var(--bg-surface)",
                    color: isUser ? "var(--accent-contrast)" : "var(--text-primary)",
                    border: isUser ? "none" : "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {!isUser && msg.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <BookOpenCheck className="w-3 h-3" style={{ color: "var(--accent)" }} />
                      {msg.citations.map((cite, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-mono-num px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: "var(--accent-soft)",
                            color: "var(--accent)",
                          }}
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" }}
                  >
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: "var(--accent)" }} />
            <span>Reading tender clauses...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about this tender PDF..."
          className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-primary)",
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-contrast)",
          }}
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </div>
  );
}
