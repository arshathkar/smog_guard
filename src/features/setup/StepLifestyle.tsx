import { GlassCard } from "@/ui/Glass";
import { CommuteSection } from "@/features/setup/LifestyleSections";
import { FuelHeatingFields, RespiratorFlags } from "@/features/setup/LifestyleFuelFields";
import type { Lifestyle } from "@/domain/schema";
import { t } from "@/copy/en";

interface StepLifestyleProps {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
  onBack: () => void;
  onFinish: () => void;
}

/** Step 4 of setup: configure cooking fuel, heating, commute mode, and respirator availability. */
export function StepLifestyle({ lifestyle, onChange, onBack, onFinish }: StepLifestyleProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-bold text-[var(--ink)]">{t("setup.life.title")}</h2>
      <p className="text-xs text-[var(--muted)]">{t("setup.life.desc")}</p>
      <div className="space-y-3 text-xs">
        <FuelHeatingFields lifestyle={lifestyle} onChange={onChange} />
        <CommuteSection lifestyle={lifestyle} onChange={onChange} />
        <RespiratorFlags lifestyle={lifestyle} onChange={onChange} />
      </div>
      <div className="flex justify-between pt-2 border-t border-[var(--glass-border)]">
        <button
          onClick={onBack}
          className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t("setup.back")}
        </button>
        <button
          onClick={onFinish}
          className="px-6 py-2.5 rounded-full text-sm font-bold bg-[var(--brand)] text-[var(--on-brand)] shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
        >
          {t("setup.finish")}
        </button>
      </div>
    </GlassCard>
  );
}
