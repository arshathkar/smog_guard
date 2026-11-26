interface AskInputBarProps {
  query: string;
  loading: boolean;
  onQueryChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const SUGGESTIONS = [
  "Should I open windows today?",
  "Do paper masks work?",
  "How big a purifier for a 4x4m room?",
  "Can kids play outside?",
];

/** Render quick suggestion chips and query submission bar for SmogGuard Assistant. */
export function AskInputBar({ query, loading, onQueryChange, onSubmit }: AskInputBarProps) {
  return (
    <>
      <div className="px-3 py-2 border-t border-[var(--glass-border)] bg-[var(--glass-2)] flex gap-1.5 overflow-x-auto">
        {SUGGESTIONS.map((promptText) => (
          <button
            key={promptText}
            type="button"
            onClick={() => onQueryChange(promptText)}
            className="px-3 py-1 rounded-full text-xs text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--surface-solid)] border border-[var(--glass-border)] whitespace-nowrap transition-colors cursor-pointer min-h-[30px]"
          >
            {promptText}
          </button>
        ))}
      </div>

      <form
        onSubmit={onSubmit}
        className="p-3 border-t border-[var(--glass-border)] flex gap-2 bg-[var(--surface-solid)]"
      >
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Ask about air, purifiers, or daily habits"
          placeholder="Ask about air, purifiers, or daily habits..."
          className="flex-1 px-4 py-2 rounded-full text-sm border border-[var(--glass-border)] bg-[var(--page)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
        />
        <button
          type="submit"
          disabled={!query.trim() || loading}
          className="px-5 py-2 rounded-full text-sm btn-radiant disabled:opacity-50 min-h-[40px] cursor-pointer"
        >
          Send
        </button>
      </form>
    </>
  );
}
