// @req R-004, R-005, R-008, R-009, R-030, R-032, R-033
"use client";

import { useTodayPlan } from "@/features/today/useTodayPlan";
import { AirNowCard } from "@/features/today/AirNowCard";
import { AdvisoryCard } from "@/features/today/AdvisoryCard";
import { MemberSelector } from "@/features/today/MemberSelector";
import { OutdoorWindowsCard } from "@/features/today/OutdoorWindowsCard";
import { ActionsListCard } from "@/features/today/ActionsListCard";
import { OutlookCard } from "@/features/today/OutlookCard";
import { t } from "@/copy/en";

export default function TodayPage() {
  const plan = useTodayPlan();
  const { data } = plan;

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {plan.sampleMode && (
        <div
          className="rounded-[var(--r-control)] px-3 py-2 text-sm font-medium flex items-center justify-between status-warning"
          role="alert"
        >
          <span>{t("status.sampleBanner")}</span>
          <span className="text-xs opacity-75 font-mono">{t("today.sampleTimestamp")}</span>
        </div>
      )}

      {data.isCalibrated && (
        <div className="rounded-[var(--r-control)] px-3 py-2 text-xs font-medium flex items-center justify-between status-info">
          <span>
            {t("today.calib.status", {
              pm25: plan.calibration?.pm25 ?? 0,
              scale: data.calibrationScale.toFixed(2),
              clamped: data.calibrationClamped ? t("today.calib.clampedNote") : "",
            })}
          </span>
          <button onClick={plan.handleRemoveCalibration} className="underline font-bold ml-2 hover:opacity-80">
            {t("today.calib.reset")}
          </button>
        </div>
      )}

      <AirNowCard
        data={data}
        showCalibForm={plan.showCalibForm}
        manualInput={plan.manualInput}
        onToggleCalib={() => plan.setShowCalibForm(!plan.showCalibForm)}
        onManualInputChange={plan.setManualInput}
        onApplyCalib={plan.handleApplyCalibration}
        onCloseCalib={() => plan.setShowCalibForm(false)}
      />

      <AdvisoryCard
        category={data.category}
        general={data.advisoryGeneral}
        sensitive={data.advisorySensitive}
      />

      <MemberSelector
        members={data.members}
        selectedIdx={plan.selectedMemberIdx}
        onSelect={plan.setSelectedMemberIdx}
      />

      <OutdoorWindowsCard wind={data.outdoorWindow} tomorrow={data.tomorrowWindow} />

      <ActionsListCard
        topActions={plan.topActions}
        moreActions={plan.moreActions}
        addedActions={plan.addedActions}
        onToggleAdd={plan.toggleAddToDay}
      />

      <OutlookCard outlook={data.outlook} />

      <footer className="text-xs text-[var(--muted)] pt-2 leading-relaxed">{t("label.attribution")}</footer>
    </div>
  );
}
