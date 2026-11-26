import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

/** Render important guidance disclaimer and model uncertainty scope on the About screen. */
export function LimitsCard() {
  return (
    <GlassCard className="space-y-2 border-l-4 border-l-[var(--brand)]">
      <h2 className="text-sm font-bold text-[var(--ink)]">{t("about.limits.title")}</h2>
      <p className="text-xs text-[var(--muted)] leading-relaxed">
        <strong>{t("about.limits.lead")}</strong>
        {t("about.limits.leadRest")}
      </p>
      <p className="text-xs text-[var(--muted)] leading-relaxed">{t("about.limits.body")}</p>
    </GlassCard>
  );
}
