import { GlassCard } from "@/ui/Glass";
import type { Category } from "@/domain/schema";
import { t } from "@/copy/en";

interface AdvisoryCardProps {
  category: Category;
  general: string;
  sensitive: string;
}

/** Render MoHFW/NCDC general and sensitive-group health advisory banner for the active NAQI band. */
export function AdvisoryCard({ category, general, sensitive }: AdvisoryCardProps) {
  return (
    <GlassCard className={`space-y-2 border-l-4 border-aqi-${category}`}>
      <p className="text-xs font-bold text-[var(--muted)] uppercase tracking-wide">
        {t("today.advisory.header")}
      </p>
      <p className="text-sm text-[var(--ink)]">
        <strong>{t("today.banner.general")}:</strong> {general}
      </p>
      <p className="text-sm text-[var(--ink)]">
        <strong>{t("today.banner.sensitive")}:</strong> {sensitive}
      </p>
      <p className="text-xs text-[var(--muted)] italic pt-1">
        {t("disclaimer.general")} {t("today.unwell")}
      </p>
    </GlassCard>
  );
}
