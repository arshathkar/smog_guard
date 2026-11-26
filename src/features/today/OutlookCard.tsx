import { GlassCard } from "@/ui/Glass";
import { CategoryChip, type AqiCategory } from "@/ui/Chip";
import { CATEGORY_INFO } from "@/engines/aqi";
import type { OutlookDay } from "@/domain/use-today";
import { t } from "@/copy/en";

/** Render 5-day NAQI outlook grid with estimated category badges. */
export function OutlookCard({ outlook }: { outlook: OutlookDay[] }) {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("today.outlook")}</h2>
      <div className="grid grid-cols-5 gap-2 text-center">
        {outlook.map((d) => (
          <div key={d.label} className="space-y-1 p-1 rounded bg-[var(--glass-2)]">
            <span className="text-xs font-medium text-[var(--muted)] block">{d.label}</span>
            <div className="text-lg font-bold tabular-nums text-[var(--ink)]">{d.aqi}</div>
            <CategoryChip
              category={CATEGORY_INFO[d.category].label as AqiCategory}
              showRange={false}
              className="text-[10px] !px-1 !py-0.5 mx-auto"
            />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
