"use client";

import { useState, useRef, useEffect } from "react";
import { useStore } from "@/domain/store";
import { evidenceCards, searchCards } from "@/data/evidence";
import { AgeBandSchema, TightnessSchema } from "@/domain/schema";
import type { AskMessage, ProposedOp } from "@/ui/ask/types";

const INITIAL_MESSAGE: AskMessage = {
  role: "assistant",
  content:
    "Hello! I am SmogGuard Assistant. Ask me anything about navigating winter smog, outdoor safety windows, purifier sizing, or travel alternatives. Every answer is grounded in verified health evidence.",
  citations: ["B-01"],
};

function loadStoredKey(): string | undefined {
  try {
    return localStorage.getItem("smogguard.gemini_key") || undefined;
  } catch {
    return undefined;
  }
}

export function useAskDock() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionToast, setActionToast] = useState<{ msg: string; canUndo: boolean } | null>(null);
  const [messages, setMessages] = useState<AskMessage[]>([INITIAL_MESSAGE]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const aiEnabled = useStore((s) => s.preferences.aiEnabled);
  const members = useStore((s) => s.members);
  const addMember = useStore((s) => s.addMember);
  const updateRoom = useStore((s) => s.updateRoom);
  const undo = useStore((s) => s.undo);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages]);

  const showToast = (msg: string, allowUndo = false) => {
    setActionToast({ msg, canUndo: allowUndo });
    setTimeout(() => setActionToast(null), 4000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setQuery("");
    setLoading(true);

    try {
      const matched = searchCards(text, 5);
      const evidence = matched.length > 0 ? matched.map((c) => c.id) : evidenceCards.slice(0, 5).map((c) => c.id);

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "ask@v1",
          input: text,
          evidence,
          memberNames: members.map((m) => m.name),
          apiKey: loadStoredKey(),
        }),
      });
      const data = await res.json();

      if (data.status === "emergency" || data.status === "medical") {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.output.reply, isEmergency: data.status === "emergency", isMedical: data.status === "medical" },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              data.output?.answer ??
              data.output?.reply ??
              "Guidance: Focus on keeping main rooms sealed with an active purifier during high outdoor pollution hours.",
            citations: data.output?.citations ?? ["B-01", "B-03"],
            ops: data.output?.ops ?? [],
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
      const parsed = AgeBandSchema.safeParse(op.ageBand);
      if (!parsed.success) {
        showToast("Ignored unsupported age group in suggestion.");
        return;
      }
      addMember({
        name: `Member (${parsed.data})`,
        ageBand: parsed.data,
        sensitive: { breathing: !!op.sensitive, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      });
      showToast("Added member to your household.", true);
    } else if (op.op === "SET_ROOM_TIGHTNESS" && op.tightness) {
      const parsed = TightnessSchema.safeParse(op.tightness);
      if (!parsed.success) {
        showToast("Ignored unsupported room tightness value.");
        return;
      }
      updateRoom("main", { tightness: parsed.data });
      showToast(`Updated room tightness to ${parsed.data}`, true);
    } else if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
      updateRoom("main", { purifierCadr: op.cadrM3h });
      showToast(`Updated purifier CADR to ${op.cadrM3h} m³/h.`, true);
    }
  };

  const handleUndoOp = () => {
    undo();
    showToast("Change undone.", false);
  };

  return {
    isOpen,
    setIsOpen,
    query,
    setQuery,
    loading,
    actionToast,
    messages,
    messagesEndRef,
    aiEnabled,
    handleSend,
    handleApplyOp,
    handleUndoOp,
  };
}
