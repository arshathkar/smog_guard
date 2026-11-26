import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

interface AiExtractCardProps {
  sentence: string;
  extracting: boolean;
  feedback: string | null;
  onSentenceChange: (val: string) => void;
  onExtract: () => void;
}

/** Render free-text AI profile extraction card for Step 0 onboarding. */
export function AiExtractCard({
  sentence,
  extracting,
  feedback,
  onSentenceChange,
  onExtract,
}: AiExtractCardProps) {
  return (
    <GlassCard className="space-y-3 border-2 border-[var(--brand)]/20">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-pulse" />
        <h2 className="text-sm font-bold text-[var(--ink)]">{t("setup.ai.title")}</h2>
      </div>
      <p className="text-xs text-[var(--muted)]">{t("setup.ai.desc")}</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={sentence}
          onChange={(e) => onSentenceChange(e.target.value)}
          aria-label={t("setup.ai.title")}
          placeholder={t("setup.ai.placeholder")}
          className="flex-1 px-3 py-2 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
        />
        <button
          onClick={onExtract}
          disabled={extracting || !sentence.trim()}
          className="px-4 py-2 rounded-[var(--r-control)] text-xs font-semibold bg-[var(--brand)] text-[var(--on-brand)] disabled:opacity-50 min-h-[38px] transition-opacity cursor-pointer"
        >
          {extracting ? t("setup.ai.extracting") : t("setup.ai.button")}
        </button>
      </div>
      {feedback && (
        <p className="text-xs font-medium text-[var(--brand-strong)] bg-[var(--glass-2)] p-2 rounded">
          {feedback}
        </p>
      )}
    </GlassCard>
  );
}
