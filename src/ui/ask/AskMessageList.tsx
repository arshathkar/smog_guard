import type { AskMessage, ProposedOp } from "@/ui/ask/types";
import { AskOpPreview } from "@/ui/ask/AskOpPreview";
import { t } from "@/copy/en";

interface AskMessageListProps {
  messages: AskMessage[];
  loading: boolean;
  endRef: React.RefObject<HTMLDivElement | null>;
  onApplyOp: (op: ProposedOp) => void;
}

/** Render conversation message history with verified evidence citation chips and loading indicator. */
export function AskMessageList({ messages, loading, endRef, onApplyOp }: AskMessageListProps) {
  return (
    <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
      {messages.map((m, i) => (
        <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
          <div
            className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
              m.role === "user"
                ? "btn-radiant rounded-br-none shadow-sm"
                : m.isEmergency
                  ? "status-danger border border-[var(--danger-text)] rounded-bl-none font-medium"
                  : "glass-card text-[var(--ink)] rounded-bl-none border border-[var(--glass-border)] shadow-sm"
            }`}
          >
            <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>

            {m.citations && m.citations.length > 0 && (
              <div className="mt-2.5 pt-1.5 border-t border-[var(--glass-border)] flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-[var(--muted)]">
                  {t("ask.sources")}:
                </span>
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

            {m.ops && m.ops.length > 0 && <AskOpPreview ops={m.ops} onApply={onApplyOp} />}
          </div>
        </div>
      ))}

      {loading && (
        <div className="flex items-center gap-2 text-xs text-[var(--brand-strong)] font-medium p-2">
          <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-ping" />
          <span>Consulting MoHFW verified guidelines...</span>
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
