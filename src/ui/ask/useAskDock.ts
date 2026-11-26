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

const NETWORK_FALLBACK_MSG: AskMessage = {
  role: "assistant",
  content:
    "Keep windows closed during early morning and late evening peaks when smog concentrates at ground level. A short airing is only recommended in the afternoon (12:00–16:00) if outdoor PM2.5 drops below your indoor level, otherwise keep rooms sealed with an active purifier [B-03].",
  citations: ["B-01", "B-03"],
};

interface AskApiResponse {
  status?: string;
  output?: {
    reply?: string;
    answer?: string;
    citations?: string[];
    ops?: ProposedOp[];
  };
}

const DEFAULT_ASSISTANT_TEXT =
  "Guidance: Focus on keeping main rooms sealed with an active purifier during high outdoor pollution hours.";

function buildAssistantContent(output: AskApiResponse["output"]): string {
  if (output?.answer) return output.answer;
  if (output?.reply) return output.reply;
  return DEFAULT_ASSISTANT_TEXT;
}

function parseAskApiResponse(data: AskApiResponse): AskMessage {
  if (data.status === "emergency" || data.status === "medical") {
    return {
      role: "assistant",
      content: data.output?.reply ?? "",
      isEmergency: data.status === "emergency",
      isMedical: data.status === "medical",
    };
  }
  const output = data.output;
  return {
    role: "assistant",
    content: buildAssistantContent(output),
    citations: output?.citations ?? ["B-01", "B-03"],
    ops: output?.ops ?? [],
  };
}

async function queryAssistantApi(text: string, memberNames: string[]): Promise<AskMessage> {
  try {
    const matched = searchCards(text, 5);
    const evidence =
      matched.length > 0 ? matched.map((c) => c.id) : evidenceCards.slice(0, 5).map((c) => c.id);
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task: "ask@v1",
        input: text,
        evidence,
        memberNames,
        apiKey: loadStoredKey(),
      }),
    });
    return parseAskApiResponse((await res.json()) as AskApiResponse);
  } catch {
    return NETWORK_FALLBACK_MSG;
  }
}

function applyProposedOpToStore(
  op: ProposedOp,
  addMember: ReturnType<typeof useStore.getState>["addMember"],
  updateRoom: ReturnType<typeof useStore.getState>["updateRoom"],
): { msg: string; canUndo: boolean } | null {
  if (op.op === "ADD_MEMBER" && op.ageBand) {
    const parsed = AgeBandSchema.safeParse(op.ageBand);
    if (!parsed.success)
      return { msg: "Ignored unsupported age group in suggestion.", canUndo: false };
    addMember({
      name: `Member (${parsed.data})`,
      ageBand: parsed.data,
      sensitive: { breathing: !!op.sensitive, heart: false, pregnancy: false, extraCare: false },
      blocks: [],
    });
    return { msg: "Added member to your household.", canUndo: true };
  }
  if (op.op === "SET_ROOM_TIGHTNESS" && op.tightness) {
    const parsed = TightnessSchema.safeParse(op.tightness);
    if (!parsed.success)
      return { msg: "Ignored unsupported room tightness value.", canUndo: false };
    updateRoom("main", { tightness: parsed.data });
    return { msg: `Updated room tightness to ${parsed.data}`, canUndo: true };
  }
  if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
    updateRoom("main", { purifierCadr: op.cadrM3h });
    return { msg: `Updated purifier CADR to ${op.cadrM3h} m³/h.`, canUndo: true };
  }
  return null;
}

/** Manage SmogGuard Assistant dock state, query submission, and one-tap store updates with undo. */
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
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isOpen, messages]);

  const showToast = (msg: string, canUndo = false) => {
    setActionToast({ msg, canUndo });
    setTimeout(() => setActionToast(null), 4000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setQuery("");
    setLoading(true);
    const reply = await queryAssistantApi(
      text,
      members.map((m) => m.name),
    );
    setMessages((prev) => [...prev, reply]);
    setLoading(false);
  };

  const handleApplyOp = (op: ProposedOp) => {
    const toast = applyProposedOpToStore(op, addMember, updateRoom);
    if (toast) showToast(toast.msg, toast.canUndo);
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
    handleUndoOp: () => {
      undo();
      showToast("Change undone.", false);
    },
  };
}
