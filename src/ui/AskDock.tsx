// @req R-001, R-040, R-041, F8
"use client";

import { useState, useRef, useEffect } from "react";
import { useStore } from "@/domain/store";
import { evidenceCards, searchCards } from "@/data/evidence";
import { AgeBandSchema, TightnessSchema } from "@/domain/schema";

interface Message {
  role: "user" | "assistant";
  content: string;
  citations?: string[];
  ops?: ProposedOp[];
  isEmergency?: boolean;
  isMedical?: boolean;
}

interface ProposedOp {
  op: string;
  [key: string]: unknown;
}

export function AskDock() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am SmogGuard Assistant. Ask me anything about navigating winter smog, outdoor safety windows, purifier sizing, or travel alternatives. Every answer is grounded in verified health evidence.",
      citations: ["B-01"],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const aiEnabled = useStore((s) => s.preferences.aiEnabled);
  const members = useStore((s) => s.members);
  const addMember = useStore((s) => s.addMember);
  const updateRoom = useStore((s) => s.updateRoom);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages]);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      // Pick top relevant evidence cards based on user query
      const matched = searchCards(text, 5);
      const evidence = matched.length > 0
        ? matched.map((c) => c.id)
        : evidenceCards.slice(0, 5).map((c) => c.id);

      // Check for user-stored Gemini key in localStorage
      let customKey: string | undefined = undefined;
      try {
        customKey = localStorage.getItem("smogguard.gemini_key") || undefined;
      } catch {
        // ignore
      }

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "ask@v1",
          input: text,
          evidence,
          memberNames: members.map((m) => m.name),
          apiKey: customKey,
        }),
      });

      const data = await res.json();

      if (data.status === "emergency") {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.output.reply,
            isEmergency: true,
          },
        ]);
      } else if (data.status === "medical") {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.output.reply,
            isMedical: true,
          },
        ]);
      } else {
        const answer =
          data.output?.answer ??
          data.output?.reply ??
          "Guidance: Focus on keeping main rooms sealed with an active purifier during high outdoor pollution hours.";
        const citations = data.output?.citations ?? ["B-01", "B-03"];
        const ops = data.output?.ops ?? [];

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: answer,
            citations,
            ops,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Keep windows closed during early morning and late evening peaks when smog concentrates at ground level. A short airing is only recommended in the afternoon (12:00–16:00) if outdoor PM2.5 drops below your indoor level, otherwise keep rooms sealed with an active purifier [B-03].",
          citations: ["B-01", "B-03"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyOp = (op: ProposedOp) => {
    if (op.op === "ADD_MEMBER" && op.ageBand) {
      const parsedBand = AgeBandSchema.safeParse(op.ageBand);
      if (!parsedBand.success) {
        showToast("Ignored unsupported age group in suggestion.");
        return;
      }
      addMember({
        name: `Member (${parsedBand.data})`,
        ageBand: parsedBand.data,
        sensitive: { breathing: !!op.sensitive, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      });
      showToast("Added member to your household.");
    } else if (op.op === "SET_ROOM_TIGHTNESS" && op.tightness) {
      const parsedTightness = TightnessSchema.safeParse(op.tightness);
      if (!parsedTightness.success) {
        showToast("Ignored unsupported room tightness value.");
        return;
      }
      updateRoom("main", { tightness: parsedTightness.data });
      showToast("Updated room tightness to " + parsedTightness.data);
    } else if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
      updateRoom("main", { purifierCadr: op.cadrM3h });
      showToast(`Updated purifier CADR to ${op.cadrM3h} m³/h.`);
    }
  };

  return (
    <>
      {/* Floating Launcher Button with Luminous Aura */}
      <div className="fixed bottom-20 right-4 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-xl text-sm font-bold text-[var(--on-brand)] transition-all duration-200 hover:scale-105 min-h-[44px] cursor-pointer"
          style={{
            background: "linear-gradient(135deg, var(--brand), var(--brand-strong))",
            boxShadow: "0 4px 20px -2px rgba(6, 182, 212, 0.45)",
          }}
          aria-label={isOpen ? "Close AI Assistant" : "Open SmogGuard Assistant"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Ask Assistant</span>
        </button>
      </div>

      {/* Assistant Modal / Dock */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="SmogGuard AI Assistant"
        >
          <div className="w-full max-w-lg h-[82vh] sm:h-[620px] flex flex-col bg-[var(--surface-solid)] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[var(--glass-border)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-3.5 border-b border-[var(--glass-border)] bg-[var(--glass-2)]">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm"
                  style={{ background: "linear-gradient(135deg, var(--brand), var(--brand-strong))" }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[var(--ink)]">SmogGuard Assistant</h2>
                  <span className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--success-text)]" />
                    {aiEnabled ? "MoHFW & CPCB Verified Knowledge Engine" : "Built-in templates mode"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close Assistant"
              >
                ✕
              </button>
            </div>

            {/* In-page Action Toast (No browser alert) */}
            {actionToast && (
              <div
                role="status"
                className="px-3 py-2 text-xs font-semibold text-center text-white bg-[var(--success-text)] transition-all animate-in fade-in"
              >
                ✓ {actionToast}
              </div>
            )}

            {/* Messages Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
                      m.role === "user"
                        ? "text-white rounded-br-none shadow-sm"
                        : m.isEmergency
                        ? "text-[var(--danger-text)] border border-[var(--danger-text)] rounded-bl-none font-medium"
                        : "glass-card text-[var(--ink)] rounded-bl-none border border-[var(--glass-border)] shadow-sm"
                    }`}
                    style={
                      m.role === "user"
                        ? { background: "linear-gradient(135deg, var(--brand), var(--brand-strong))" }
                        : m.isEmergency
                        ? { backgroundColor: "var(--danger-bg)" }
                        : {}
                    }
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>

                    {/* Evidence Citations */}
                    {m.citations && m.citations.length > 0 && (
                      <div className="mt-2.5 pt-1.5 border-t border-[var(--glass-border)] flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-[var(--muted)]">Sources:</span>
                        {m.citations.map((c) => (
                          <span
                            key={c}
                            className="text-[10px] px-1.5 py-0.5 rounded-md bg-[var(--glass-2)] text-[var(--brand-strong)] font-mono font-bold border border-[var(--glass-border)]"
                          >
                            [{c}]
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Proposed Operations Preview (PRD §6.4) */}
                    {m.ops && m.ops.length > 0 && (
                      <div className="mt-3 p-2.5 bg-[var(--surface-solid)] rounded-xl border border-[var(--brand)]/30 space-y-2">
                        <span className="text-xs font-bold text-[var(--brand-strong)] block">
                          Proposed Configuration Update:
                        </span>
                        {m.ops.map((op, opIdx) => (
                          <div key={opIdx} className="flex items-center justify-between text-xs p-1.5 rounded bg-[var(--glass-2)]">
                            <span className="font-mono font-semibold">{op.op}</span>
                            <button
                              onClick={() => handleApplyOp(op)}
                              className="px-3 py-1 rounded-full bg-[var(--brand)] text-white font-bold hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              Apply
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-[var(--brand-strong)] font-medium p-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-ping" />
                  <span>Consulting MoHFW verified guidelines...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-3 py-2 border-t border-[var(--glass-border)] bg-[var(--glass-2)] flex gap-1.5 overflow-x-auto">
              {[
                "Should I open windows today?",
                "Do paper masks work?",
                "How big a purifier for a 4x4m room?",
                "Can kids play outside?",
              ].map((promptText) => (
                <button
                  key={promptText}
                  onClick={() => setQuery(promptText)}
                  className="px-3 py-1 rounded-full text-xs text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--surface-solid)] border border-[var(--glass-border)] whitespace-nowrap transition-colors cursor-pointer min-h-[30px]"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="p-3 border-t border-[var(--glass-border)] flex gap-2 bg-[var(--surface-solid)]">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about air, purifiers, or daily habits..."
                className="flex-1 px-4 py-2 rounded-full text-sm border border-[var(--glass-border)] bg-[var(--page)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
              />
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="px-5 py-2 rounded-full text-sm font-bold text-[var(--on-brand)] disabled:opacity-50 min-h-[40px] cursor-pointer transition-opacity"
                style={{ background: "linear-gradient(135deg, var(--brand), var(--brand-strong))" }}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
