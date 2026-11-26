import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { ProgressBar } from "@/ui/ProgressBar";
import type { PurifierResult } from "@/engines/purifier";
import { t } from "@/copy/en";

const TIER_TEXT_CLASSES: Record<string, string> = {
  too_small: "text-[var(--danger-text)]",
  partial: "text-[var(--warning-text)]",
  recommended: "text-[var(--success-text)]",
  smoke_grade: "text-[var(--success-text)]",
};

const TIER_FILLS: Record<string, string> = {
  too_small: "var(--danger-text)",
  partial: "var(--warning-text)",
  recommended: "var(--success-text)",
  smoke_grade: "var(--success-text)",
};

/** Render eACH purifier sizing gauge, tier badge, and required CADR (m³/h) summary. */
export function PurifierSizingCard({ pur }: { pur: PurifierResult }) {
  const barWidth = Math.min(100, (pur.eACH / 10) * 100);
  const tierLabel = t(`purifier.tier.${pur.tier}`);
  const textCls = TIER_TEXT_CLASSES[pur.tier] ?? "text-[var(--ink)]";
  const fillColor = TIER_FILLS[pur.tier] ?? "var(--brand)";

  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">
        {t("purifier.each", { each: pur.eACH.toFixed(1) })}
      </h2>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tabular-nums text-[var(--ink)]">
          {pur.eACH.toFixed(1)}
        </span>
        <span className="text-sm text-[var(--muted)]">{t("home.unitAch")}</span>
      </div>

      <ProgressBar
        percent={barWidth}
        fillColor={fillColor}
        label={`${pur.eACH.toFixed(1)} ${t("home.unitAch")}: ${tierLabel}`}
        markers={[20, 48, 75]}
      />

      <div className="flex justify-between text-xs text-[var(--muted)]">
        <span>{t("home.scale.tooSmall")}</span>
        <span>{t("home.scale.partial")}</span>
        <span>{t("home.scale.recommended")}</span>
        <span className={`font-semibold ${textCls}`}>{tierLabel}</span>
      </div>

      <p className="text-sm text-[var(--muted)]">
        {t("purifier.maxRoom", { volume: pur.maxVolumeFor4_8 })}{" "}
        {t("purifier.need", { cadr: pur.neededCADR4_8 })}
      </p>
      <ConfidenceChip level="high" />
    </GlassCard>
  );
}
