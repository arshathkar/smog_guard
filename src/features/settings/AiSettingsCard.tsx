import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

interface AiSettingsCardProps {
  aiEnabled: boolean;
  geminiKey: string;
  isTesting: boolean;
  testStatus: { ok: boolean; msg: string } | null;
  onToggleAi: () => void;
  onKeyChange: (val: string) => void;
  onSaveKey: () => void;
  onTestKey: () => void;
}

function AiEnableHeader({ aiEnabled, onToggleAi }: { aiEnabled: boolean; onToggleAi: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-[var(--ink)]">{t("settings.ai")}</h2>
        <p className="text-xs text-[var(--muted)]">{t("settings.ai.helpFull")}</p>
      </div>
      <button
        onClick={onToggleAi}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px] ${
          aiEnabled ? "bg-[var(--brand)]" : "bg-[var(--glass-border)]"
        }`}
        role="switch"
        aria-checked={aiEnabled}
        aria-label={t("settings.ai")}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
            aiEnabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

/** Render AI assistant enable switch and optional local Gemini API key tester. */
export function AiSettingsCard({
  aiEnabled,
  geminiKey,
  isTesting,
  testStatus,
  onToggleAi,
  onKeyChange,
  onSaveKey,
  onTestKey,
}: AiSettingsCardProps) {
  return (
    <GlassCard className="space-y-4">
      <AiEnableHeader aiEnabled={aiEnabled} onToggleAi={onToggleAi} />

      <div className="pt-3 border-t border-[var(--glass-border)] space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-1">
          <label htmlFor="gemini-key-input" className="text-xs font-semibold text-[var(--ink)]">
            {t("settings.ai.keyLabel")}
          </label>
          <span className="text-[11px] text-[var(--brand-strong)] font-medium">
            {t("settings.ai.fallbackBadge")}
          </span>
        </div>
        <p className="text-xs text-[var(--muted)]">{t("settings.ai.keyDesc")}</p>
        <div className="flex gap-2 items-center">
          <input
            id="gemini-key-input"
            type="password"
            placeholder={t("settings.ai.keyPlaceholder")}
            value={geminiKey}
            onChange={(e) => onKeyChange(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-full text-xs border border-[var(--glass-border)] bg-[var(--page)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
          />
          <button
            onClick={onSaveKey}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--brand)] text-[var(--on-brand)] hover:opacity-90 transition-opacity min-h-[32px] cursor-pointer"
          >
            {t("settings.ai.saveKey")}
          </button>
          <button
            onClick={onTestKey}
            disabled={isTesting || !geminiKey.trim()}
            className="px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors min-h-[32px] disabled:opacity-50 cursor-pointer"
          >
            {isTesting ? t("settings.ai.testingKey") : t("settings.ai.testKey")}
          </button>
        </div>
        {testStatus && (
          <div
            className={`text-xs p-2 rounded-lg font-medium ${testStatus.ok ? "status-success" : "status-danger"}`}
          >
            {testStatus.msg}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
