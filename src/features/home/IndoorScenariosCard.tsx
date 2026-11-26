import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { t } from "@/copy/en";

interface ScenarioItem {
  label: string;
  central: number;
  range: string;
}

interface IndoorScenariosCardProps {
  roomName: string;
  outdoorMean: number;
  scenarios: ScenarioItem[];
}

/** Render simulated indoor PM2.5 (µg/m³) means with conservative/optimistic uncertainty ranges. */
export function IndoorScenariosCard({
  roomName,
  outdoorMean,
  scenarios,
}: IndoorScenariosCardProps) {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">
        {t("home.model.title", { room: roomName })}
      </h2>
      <p className="text-sm text-[var(--muted)]">{t("home.todayOutdoor", { mean: outdoorMean })}</p>

      {scenarios.map((s) => (
        <div
          key={s.label}
          className="flex items-center justify-between p-2 rounded-[var(--r-control)] bg-[var(--glass-2)]"
        >
          <span className="text-sm text-[var(--ink)] flex-1">{s.label}</span>
          <div className="text-right">
            <span className="text-lg font-bold tabular-nums text-[var(--ink)]">{s.central}</span>
            <span className="text-xs text-[var(--muted)] ml-1">µg/m³</span>
            <div className="text-xs text-[var(--muted)]">{t("home.range", { range: s.range })}</div>
          </div>
        </div>
      ))}

      <ConfidenceChip level="medium" />
      <details className="text-xs text-[var(--brand-strong)]">
        <summary className="font-medium cursor-pointer hover:underline">
          {t("impact.how")} ▾
        </summary>
        <p className="mt-1 text-[var(--muted)]">{t("home.model.help")}</p>
      </details>
    </GlassCard>
  );
}
