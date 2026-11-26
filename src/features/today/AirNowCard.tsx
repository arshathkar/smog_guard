import { GlassCard } from "@/ui/Glass";
import { CategoryChip, type AqiCategory } from "@/ui/Chip";
import type { TodayData } from "@/domain/use-today";
import { t } from "@/copy/en";

interface AirNowCardProps {
  data: TodayData;
  showCalibForm: boolean;
  manualInput: string;
  onToggleCalib: () => void;
  onManualInputChange: (val: string) => void;
  onApplyCalib: (e: React.FormEvent) => void;
  onCloseCalib: () => void;
}

function CalibrationForm({
  data,
  manualInput,
  onManualInputChange,
  onApplyCalib,
  onCloseCalib,
}: {
  data: TodayData;
  manualInput: string;
  onManualInputChange: (val: string) => void;
  onApplyCalib: (e: React.FormEvent) => void;
  onCloseCalib: () => void;
}) {
  return (
    <form
      onSubmit={onApplyCalib}
      className="p-3 bg-[var(--glass-2)] rounded-[var(--r-control)] space-y-2"
    >
      <label htmlFor="calib-val" className="text-xs font-semibold text-[var(--ink)] block">
        {t("today.calib.prompt")}
      </label>
      <div className="flex gap-2">
        <input
          id="calib-val"
          type="number"
          min="1"
          max="2000"
          value={manualInput}
          onChange={(e) => onManualInputChange(e.target.value)}
          placeholder="e.g. 310"
          className="w-32 px-3 py-1.5 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-[var(--r-control)] text-xs font-semibold bg-[var(--brand)] text-[var(--on-brand)]"
        >
          {t("today.calib.apply")}
        </button>
        <button
          type="button"
          onClick={onCloseCalib}
          className="px-2 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t("today.calib.cancel")}
        </button>
      </div>
      <p className="text-[11px] text-[var(--muted)]">
        {t("today.calib.hint", {
          model: Math.round(data.hourlyPM25Today[data.currentHour] ?? 270),
        })}
      </p>
    </form>
  );
}

function HourlySparkline({ hourly, currentHour }: { hourly: number[]; currentHour: number }) {
  const maxVal = Math.max(...hourly, 350);
  return (
    <div className="space-y-1 pt-1">
      <div className="flex justify-between text-[11px] text-[var(--muted)]">
        <span>{t("today.sparkline.title")}</span>
        <span>{t("today.sparkline.who")}</span>
      </div>
      <svg
        role="img"
        aria-label={t("a11y.chart.hourly")}
        viewBox="0 0 240 48"
        preserveAspectRatio="none"
        className="w-full h-12 border-b border-[var(--glass-border)] block"
      >
        {hourly.map((val, h) => {
          const barH = Math.max(4, Math.min(46, Math.round((val / maxVal) * 46)));
          const isCurrent = h === currentHour;
          return (
            <rect
              key={h}
              x={h * 10 + 1}
              y={48 - barH}
              width="8"
              height={barH}
              rx="1.5"
              fill={isCurrent ? "var(--brand)" : "var(--aqi-severe-bg)"}
              fillOpacity={isCurrent ? 1 : 0.65}
            >
              <title>{`${h}:00 - ${Math.round(val)} µg/m³`}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

/** Display the hero current NAQI readout, optional monitor calibration form, and 24-hour sparkline. */
export function AirNowCard({
  data,
  showCalibForm,
  manualInput,
  onToggleCalib,
  onManualInputChange,
  onApplyCalib,
  onCloseCalib,
}: AirNowCardProps) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide">
          {t("label.pmEstimate")} · {data.currentHour}:00 · {data.placeName.split(",")[0]}
        </span>
        <button
          onClick={onToggleCalib}
          className="text-xs text-[var(--brand-strong)] font-medium hover:underline"
        >
          {data.isCalibrated ? t("today.calib.editBtn") : t("today.calib.addBtn")}
        </button>
      </div>

      {showCalibForm && (
        <CalibrationForm
          data={data}
          manualInput={manualInput}
          onManualInputChange={onManualInputChange}
          onApplyCalib={onApplyCalib}
          onCloseCalib={onCloseCalib}
        />
      )}

      <div className="flex items-baseline gap-3">
        <span className="tabular-nums font-bold leading-none text-aqi-display">{data.aqi}</span>
        <CategoryChip category={data.categoryLabel as AqiCategory} />
      </div>

      <p className="text-sm text-[var(--muted)]">{t("who.multiple", { x: data.whoMultiple })}</p>
      <HourlySparkline hourly={data.hourlyPM25Today} currentHour={data.currentHour} />
      <p className="text-xs text-[var(--muted)]">{t("label.modelNote")}</p>
    </GlassCard>
  );
}
