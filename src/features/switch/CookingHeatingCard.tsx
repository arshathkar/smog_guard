import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { BurningSaving } from "@/engines/emissions";
import { t } from "@/copy/en";

interface CookingHeatingCardProps {
  wood: BurningSaving;
  heaterKgCo2e: number;
}

/** Render LPG/electric cooking and space-heating switch benefits against solid fuel burning. */
export function CookingHeatingCard({ wood, heaterKgCo2e }: CookingHeatingCardProps) {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">
        {t("switch.cookingHeating.title")}
      </h2>

      <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
        <p className="text-sm font-medium text-[var(--ink)]">{t("switch.cooking.title")}</p>
        <p className="text-sm text-[var(--muted)]">
          {t("switch.cooking.detail", { central: wood.central })}
        </p>
        <ConfidenceChip level="medium" />
      </div>

      <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
        <p className="text-sm font-medium text-[var(--ink)]">{t("switch.heating.title")}</p>
        <p className="text-sm text-[var(--muted)]">
          {t("switch.heating.detail", { kg: heaterKgCo2e })}
        </p>
        <ConfidenceChip level="medium" />
      </div>
    </GlassCard>
  );
}
