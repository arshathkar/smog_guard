// @req R-001, R-040, R-041, F8
"use client";

import { useAskDock } from "@/ui/ask/useAskDock";
import { AskMessageList } from "@/ui/ask/AskMessageList";
import { AskInputBar } from "@/ui/ask/AskInputBar";
import { t } from "@/copy/en";

function AskModalHeader({ aiEnabled, onClose }: { aiEnabled: boolean; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between p-3.5 border-b border-[var(--glass-border)] bg-[var(--glass-2)]">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full flex items-center justify-center btn-radiant shadow-sm">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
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
        onClick={onClose}
        className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors cursor-pointer"
        aria-label="Close Assistant"
      >
        ✕
      </button>
    </div>
  );
}

function AskLauncherButton({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="fixed bottom-20 right-4 z-40">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-xl text-sm btn-radiant transition-all duration-200 hover:scale-105 min-h-[44px] cursor-pointer"
        aria-label={
          isOpen ? "Ask Assistant — close AI Assistant" : "Ask Assistant — open SmogGuard Assistant"
        }
        aria-expanded={isOpen}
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
  );
}

/** Floating AI assistant launcher button and modal dialog backed by evidence retrieval and Claims Guard. */
export function AskDock() {
  const dock = useAskDock();

  return (
    <>
      <AskLauncherButton isOpen={dock.isOpen} onToggle={() => dock.setIsOpen(!dock.isOpen)} />
      {dock.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="SmogGuard AI Assistant"
          onKeyDown={(e) => e.key === "Escape" && dock.setIsOpen(false)}
          onClick={(e) => e.target === e.currentTarget && dock.setIsOpen(false)}
        >
          <div className="w-full max-w-lg h-[82vh] sm:h-[620px] flex flex-col bg-[var(--surface-solid)] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[var(--glass-border)] overflow-hidden">
            <AskModalHeader aiEnabled={dock.aiEnabled} onClose={() => dock.setIsOpen(false)} />
            {dock.actionToast && (
              <div
                role="status"
                className="px-3 py-2 text-xs font-semibold flex items-center justify-center gap-3 status-success"
              >
                <span>✓ {dock.actionToast.msg}</span>
                {dock.actionToast.canUndo && (
                  <button
                    onClick={dock.handleUndoOp}
                    className="underline font-bold cursor-pointer"
                  >
                    {t("ask.undo")}
                  </button>
                )}
              </div>
            )}
            <AskMessageList
              messages={dock.messages}
              loading={dock.loading}
              endRef={dock.messagesEndRef}
              onApplyOp={dock.handleApplyOp}
            />
            <AskInputBar
              query={dock.query}
              loading={dock.loading}
              onQueryChange={dock.setQuery}
              onSubmit={dock.handleSend}
            />
          </div>
        </div>
      )}
    </>
  );
}
