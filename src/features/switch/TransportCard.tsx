import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { TransportSaving } from "@/engines/emissions";
import { t } from "@/copy/en";

interface TransportCardProps {
  commuteMode: string;
  kmPerWeek: number;
  metro: TransportSaving;
  bus: TransportSaving;
  carpool2: TransportSaving;
  carpool3: TransportSaving;
}

/** Render weekly CO2e savings (kg CO2e/week) when switching commute mode or carpooling. */
export function TransportCard({
  commuteMode,
  kmPerWeek,
  metro,
  bus,
  carpool2,
  carpool3,
}: TransportCardProps) {
  const rows = [
    { label: t("switch.transport.metro"), saving: metro, conf: "high" as const },
    { label: t("switch.transport.bus"), saving: bus, conf: "high" as const },
  ];

  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("switch.transport.title")}</h2>
      <p className="text-xs text-[var(--muted)]">
        {t("switch.transport.current", { mode: commuteMode, km: kmPerWeek })}
      </p>

      {rows.map((row) => (
        <div
          key={row.label}
          className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]"
        >
          <p className="text-sm font-medium text-[var(--ink)]">{row.label}</p>
          <p className="text-sm text-[var(--muted)]">
            {t("switch.transport.saves", {
              central: row.saving.central,
              low: row.saving.low,
              high: row.saving.high,
            })}
          </p>
          <ConfidenceChip level={row.conf} />
        </div>
      ))}

      <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
        <p className="text-sm font-medium text-[var(--ink)]">
          {t("switch.transport.carpoolTitle")}
        </p>
        <p className="text-sm text-[var(--muted)]">
          {t("switch.transport.carpool2", { central: carpool2.central })}
        </p>
        <p className="text-sm text-[var(--muted)]">
          {t("switch.transport.carpool3", { central: carpool3.central })}
        </p>
        <ConfidenceChip level="high" />
      </div>

      <div className="p-3 rounded-[var(--r-control)] space-y-1 bg-[var(--glass-2)]">
        <p className="text-sm font-medium text-[var(--ink)]">{t("switch.transport.activeTitle")}</p>
        <p className="text-sm text-[var(--warning-text)]">{t("switch.active.gate")}</p>
      </div>
    </GlassCard>
  );
}
