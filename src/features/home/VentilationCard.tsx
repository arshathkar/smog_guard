import { GlassCard } from "@/ui/Glass";
import type { VentilationResult } from "@/engines/windows";
import { t } from "@/copy/en";

/** Render afternoon (12:00-16:00) window airing advice comparing outdoor and indoor PM2.5 (µg/m³). */
export function VentilationCard({ vent }: { vent: VentilationResult }) {
  const isOk = vent.state === "recommended";

  return (
    <GlassCard className="space-y-2">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("home.airing.title")}</h2>
      <span
        className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${
          isOk ? "status-success" : "status-warning"
        }`}
      >
        {isOk ? t("home.airing.ok") : t("home.airing.must")}
      </span>
      <p className="text-sm text-[var(--ink)]">
        {isOk
          ? t("vent.recommended", { window: "12:00–16:00" })
          : t("vent.onlyIfMust", { hour: `${vent.hour}:00` })}{" "}
        {t("home.airing.compare", { out: vent.outdoorPM25, in: vent.indoorEstimate })}
      </p>
    </GlassCard>
  );
}
