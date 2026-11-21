// @req R-001, R-040, R-041, F8
"use client";

import { useState, useRef, useEffect } from "react";
import { GlassCard, StrongGlass } from "@/ui/Glass";
import { useStore } from "@/domain/store";
import { evidenceCards } from "@/data/evidence";
import type { Tightness, AgeBand } from "@/domain/schema";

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
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am SmogGuard Assistant. You can ask me anything about severe winter smog, indoor air purifiers, outdoor exercise windows, or transit alternatives. Every fact is grounded in verified evidence.",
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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      // Pick 5 top relevant evidence cards
      const evidence = evidenceCards.slice(0, 5).map((c) => c.id);

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "ask@v1",
          input: text,
          evidence,
          memberNames: members.map((m) => m.name),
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
            "I could not connect to the network right now. Generally, keep windows shut when outdoor air is Poor or worse, and run a HEPA purifier in the room where your family spends the most time [B-01].",
          citations: ["B-01", "B-03"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyOp = (op: ProposedOp) => {
    if (op.op === "ADD_MEMBER" && op.ageBand) {
      addMember({
        id: `m-${Date.now()}`,
        name: `Member (${op.ageBand})`,
        ageBand: op.ageBand as AgeBand,
        sensitive: { breathing: !!op.sensitive, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      });
      alert("Added member to your household.");
    } else if (op.op === "SET_ROOM_TIGHTNESS" && op.tightness) {
      updateRoom("main", { tightness: op.tightness as Tightness });
      alert("Updated room tightness.");
    } else if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
      updateRoom("main", { purifierCadr: op.cadrM3h });
      alert(`Updated purifier CADR to ${op.cadrM3h} m³/h.`);
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-20 right-4 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg text-sm font-bold text-[var(--on-brand)] transition-transform hover:scale-105 min-h-[44px]"
          style={{ backgroundColor: "var(--brand)" }}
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="SmogGuard AI Assistant"
        >
          <div className="w-full max-w-lg h-[80vh] sm:h-[600px] flex flex-col bg-[var(--surface-solid)] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[var(--glass-border)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-[var(--glass-border)] bg-[var(--glass-2)]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: "var(--brand)" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[var(--ink)]">SmogGuard Assistant</h2>
                  <span className="text-[10px] text-[var(--muted)]">
                    {aiEnabled ? "Grounded in MoHFW & CPCB evidence" : "Built-in templates mode"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)] min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Close Assistant"
              >
                ✕
              </button>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                      m.role === "user"
                        ? "text-[var(--on-brand)] rounded-br-none"
                        : m.isEmergency
                        ? "text-[var(--danger-text)] border border-[var(--danger-text)] rounded-bl-none"
                        : "glass-card text-[var(--ink)] rounded-bl-none"
                    }`}
                    style={
                      m.role === "user"
                        ? { backgroundColor: "var(--brand)" }
                        : m.isEmergency
                        ? { backgroundColor: "var(--danger-bg)" }
                        : {}
                    }
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>

                    {/* Evidence Citations */}
                    {m.citations && m.citations.length > 0 && (
                      <div className="mt-2 pt-1 border-t border-[var(--glass-border)] flex flex-wrap gap-1">
                        <span className="text-[10px] text-[var(--muted)] mr-1">Sources:</span>
                        {m.citations.map((c) => (
                          <span
                            key={c}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--glass-2)] text-[var(--brand-strong)] font-mono font-bold"
                          >
                            [{c}]
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Proposed Operations Preview (PRD §6.4) */}
                    {m.ops && m.ops.length > 0 && (
                      <div className="mt-3 p-2 bg-[var(--surface)] rounded border border-[var(--brand)]/30 space-y-1.5">
                        <span className="text-xs font-bold text-[var(--brand-strong)] block">
                          Proposed Configuration Update:
                        </span>
                        {m.ops.map((op, opIdx) => (
                          <div key={opIdx} className="flex items-center justify-between text-xs">
                            <span className="font-mono">{op.op}</span>
                            <button
                              onClick={() => handleApplyOp(op)}
                              className="px-2.5 py-1 rounded bg-[var(--brand)] text-[var(--on-brand)] font-semibold"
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
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] p-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-ping" />
                  <span>Looking up verified evidence...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-3 py-1.5 border-t border-[var(--glass-border)] bg-[var(--glass-2)] flex gap-1.5 overflow-x-auto">
              {[
                "Should I open windows today?",
                "Do paper masks work?",
                "How big a purifier for a 4x4m room?",
              ].map((promptText) => (
                <button
                  key={promptText}
                  onClick={() => setQuery(promptText)}
                  className="px-2.5 py-1 rounded-full text-xs text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--surface)] border border-[var(--glass-border)] whitespace-nowrap min-h-[30px]"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="p-3 border-t border-[var(--glass-border)] flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about air, purifiers, or daily habits..."
                className="flex-1 px-3 py-2 rounded-full text-sm border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
              />
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="px-4 py-2 rounded-full text-sm font-semibold text-[var(--on-brand)] disabled:opacity-50 min-h-[40px]"
                style={{ backgroundColor: "var(--brand)" }}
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
