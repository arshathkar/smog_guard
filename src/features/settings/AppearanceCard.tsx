import { GlassCard } from "@/ui/Glass";
import type { Preferences } from "@/domain/schema";
import { t } from "@/copy/en";

interface AppearanceCardProps {
  preferences: Preferences;
  onUpdate: (updates: Partial<Preferences>) => void;
}

interface PillGroupProps<T extends string | boolean> {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onSelect: (value: T) => void;
}

function PillGroup<T extends string | boolean>({
  label,
  value,
  options,
  onSelect,
}: PillGroupProps<T>) {
  return (
    <div className="space-y-2">
      <label className="text-sm text-[var(--ink)] font-medium block">{label}</label>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={opt.label}
            onClick={() => onSelect(opt.value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] capitalize transition-colors ${
              value === opt.value
                ? "bg-[var(--brand)] text-[var(--on-brand)]"
                : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MotionSwitchRow({
  motionReduced,
  onToggle,
}: {
  motionReduced: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 pt-1">
      <div>
        <h3 className="text-sm font-medium text-[var(--ink)]">{t("settings.motion.title")}</h3>
        <p className="text-xs text-[var(--muted)]">{t("settings.motion.desc")}</p>
      </div>
      <button
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px] ${
          motionReduced ? "bg-[var(--brand)]" : "bg-[var(--glass-border)]"
        }`}
        role="switch"
        aria-checked={motionReduced}
        aria-label={t("settings.motion.title")}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
            motionReduced ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

/** Render theme, glass, contrast, text-size, and reduced-motion preference controls. */
export function AppearanceCard({ preferences, onUpdate }: AppearanceCardProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-semibold text-[var(--ink)]">
        {t("settings.appearance.title")}
      </h2>

      <PillGroup
        label={t("settings.theme")}
        value={preferences.theme}
        options={[
          { label: "light", value: "light" },
          { label: "dark", value: "dark" },
          { label: "system", value: "system" },
        ]}
        onSelect={(theme) => onUpdate({ theme })}
      />

      <PillGroup
        label={t("settings.glass")}
        value={preferences.glassReduced}
        options={[
          { label: "Full", value: false },
          { label: "Reduced", value: true },
        ]}
        onSelect={(glassReduced) => onUpdate({ glassReduced })}
      />

      <PillGroup
        label={t("settings.contrast")}
        value={preferences.contrastHigh}
        options={[
          { label: "Standard", value: false },
          { label: "High", value: true },
        ]}
        onSelect={(contrastHigh) => onUpdate({ contrastHigh })}
      />

      <PillGroup
        label={t("settings.textSize")}
        value={preferences.textSize}
        options={[
          { label: "normal", value: "normal" },
          { label: "large", value: "large" },
          { label: "larger", value: "larger" },
        ]}
        onSelect={(textSize) => onUpdate({ textSize })}
      />

      <MotionSwitchRow
        motionReduced={preferences.motionReduced}
        onToggle={() => onUpdate({ motionReduced: !preferences.motionReduced })}
      />
    </GlassCard>
  );
}
