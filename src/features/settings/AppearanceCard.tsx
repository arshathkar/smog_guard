import { GlassCard } from "@/ui/Glass";
import type { Preferences } from "@/domain/schema";
import { t } from "@/copy/en";

interface AppearanceCardProps {
  preferences: Preferences;
  onUpdate: (updates: Partial<Preferences>) => void;
}

export function AppearanceCard({ preferences, onUpdate }: AppearanceCardProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("settings.appearance.title")}</h2>

      <div className="space-y-2">
        <label className="text-sm text-[var(--ink)] font-medium block">{t("settings.theme")}</label>
        <div className="flex gap-2">
          {(["light", "dark", "system"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => onUpdate({ theme: opt })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] capitalize transition-colors ${
                preferences.theme === opt
                  ? "bg-[var(--brand)] text-[var(--on-brand)]"
                  : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-[var(--ink)] font-medium block">{t("settings.glass")}</label>
        <div className="flex gap-2">
          {[
            { label: "Full", value: false },
            { label: "Reduced", value: true },
          ].map((opt) => (
            <button
              key={opt.label}
              onClick={() => onUpdate({ glassReduced: opt.value })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] transition-colors ${
                preferences.glassReduced === opt.value
                  ? "bg-[var(--brand)] text-[var(--on-brand)]"
                  : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-[var(--ink)] font-medium block">{t("settings.contrast")}</label>
        <div className="flex gap-2">
          {[
            { label: "Standard", value: false },
            { label: "High", value: true },
          ].map((opt) => (
            <button
              key={opt.label}
              onClick={() => onUpdate({ contrastHigh: opt.value })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] transition-colors ${
                preferences.contrastHigh === opt.value
                  ? "bg-[var(--brand)] text-[var(--on-brand)]"
                  : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-[var(--ink)] font-medium block">{t("settings.textSize")}</label>
        <div className="flex gap-2">
          {(["normal", "large", "larger"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => onUpdate({ textSize: opt })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] capitalize transition-colors ${
                preferences.textSize === opt
                  ? "bg-[var(--brand)] text-[var(--on-brand)]"
                  : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 pt-1">
        <div>
          <h3 className="text-sm font-medium text-[var(--ink)]">{t("settings.motion.title")}</h3>
          <p className="text-xs text-[var(--muted)]">{t("settings.motion.desc")}</p>
        </div>
        <button
          onClick={() => onUpdate({ motionReduced: !preferences.motionReduced })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px] ${
            preferences.motionReduced ? "bg-[var(--brand)]" : "bg-[var(--glass-border)]"
          }`}
          role="switch"
          aria-checked={preferences.motionReduced}
          aria-label={t("settings.motion.title")}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
              preferences.motionReduced ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>
    </GlassCard>
  );
}
