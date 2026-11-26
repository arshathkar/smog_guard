import { GlassCard } from "@/ui/Glass";
import { ProgressBar } from "@/ui/ProgressBar";
import { t } from "@/copy/en";

interface PersonalisationCardProps {
  label: string;
  pct: number;
  textCls: string;
  fill: string;
}

/** Render household setup completeness bar using accessible SVG progress gauge. */
export function PersonalisationCard({ label, pct, textCls, fill }: PersonalisationCardProps) {
  return (
    <GlassCard className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[var(--muted)] uppercase tracking-wider">
          {t("setup.meter.label")}
        </span>
        <span className={`font-bold ${textCls}`}>
          {label} ({pct}%)
        </span>
      </div>
      <ProgressBar
        percent={pct}
        fillColor={fill}
        label={`${t("setup.meter.label")}: ${label} ${pct}%`}
        heightClass="h-2"
      />
    </GlassCard>
  );
}
