import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { BurningSaving } from "@/engines/emissions";
import { t } from "@/copy/en";

interface BurningCardProps {
  wood: BurningSaving;
  leaves: BurningSaving;
  waste: BurningSaving;
}

/** Render g PM2.5 avoided per week across wood, leaves, and mixed waste burning alternatives. */
export function BurningCard({ wood, leaves, waste }: BurningCardProps) {
  const items = [
    { what: "wood", kg: 3, data: wood },
    { what: "leaves", kg: 5, data: leaves },
    { what: "mixed waste", kg: 2, data: waste },
  ];

  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("switch.burning.title")}</h2>

      {items.map((row) => (
        <div
          key={row.what}
          className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]"
        >
          <p className="text-sm font-medium text-[var(--ink)]">
            {t("switch.burning.item", { what: row.what })}
          </p>
          <p className="text-sm text-[var(--muted)]">
            {t("switch.burning.detail", {
              kg: row.kg,
              central: row.data.central,
              low: row.data.low,
              high: row.data.high,
              conf: row.data.confidence,
            })}
          </p>
          <ConfidenceChip level={row.data.confidence} />
        </div>
      ))}

      <p className="text-xs text-[var(--muted)]">{t("switch.burn.alternatives")}</p>
    </GlassCard>
  );
}
