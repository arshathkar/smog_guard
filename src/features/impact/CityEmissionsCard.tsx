import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { BurningSaving, TransportSaving } from "@/engines/emissions";
import { t } from "@/copy/en";

interface CityEmissionsCardProps {
  metro: TransportSaving;
  carpool: TransportSaving;
  woodBurn: BurningSaving;
}

/** Render weekly city-scale CO2e and PM2.5 emission reductions for metro, carpool, and no-burn switches. */
export function CityEmissionsCard({ metro, carpool, woodBurn }: CityEmissionsCardProps) {
  return (
    <div className="space-y-4">
      <GlassCard className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {t("impact.city.commuteTitle")}
            </h2>
            <p className="text-xs text-[var(--muted)]">{t("impact.city.commuteSub")}</p>
          </div>
          <ConfidenceChip level="high" />
        </div>

        <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
          <p className="text-sm font-semibold text-[var(--ink)]">{t("impact.city.metroTitle")}</p>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full status-success">
              {t("impact.city.metroSaves", { kg: metro.central })}
            </span>
            <span className="text-xs text-[var(--muted)]">
              {t("impact.city.range", { low: metro.low, high: metro.high })}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
          <p className="text-sm font-semibold text-[var(--ink)]">{t("impact.city.carpoolTitle")}</p>
          <p className="text-xs text-[var(--muted)]">
            {t("impact.city.carpoolDesc", { kg: carpool.central })}
          </p>
        </div>
      </GlassCard>

      <GlassCard className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {t("impact.city.localTitle")}
            </h2>
            <p className="text-xs text-[var(--muted)]">{t("impact.city.localSub")}</p>
          </div>
          <ConfidenceChip level="medium" />
        </div>
        <p className="text-sm text-[var(--ink)]">
          {t("impact.city.woodSummary", {
            central: woodBurn.central,
            low: woodBurn.low,
            high: woodBurn.high,
          })}
        </p>
      </GlassCard>
    </div>
  );
}
