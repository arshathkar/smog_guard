import { GlassCard } from "@/ui/Glass";
import { CategoryChip, type AqiCategory } from "@/ui/Chip";
import { CalibrationForm, HourlySparkline } from "@/features/today/AirCalibrationForm";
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
