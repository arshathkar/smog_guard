import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import {
  DoseBarRow,
  DoseHowDetails,
  MemberFilterPills,
} from "@/features/impact/DoseComparisonParts";
import type { DoseComparisonResult } from "@/engines/exposure";
import type { Member } from "@/domain/schema";
import { t } from "@/copy/en";

interface ExposureDoseCardProps {
  members: Member[];
  selectedMember: Member;
  selectedMemberId: string;
  exposureData: DoseComparisonResult;
  onSelectMember: (id: string) => void;
}

/** Display household member selector and before/after daily PM2.5 inhaled-dose comparison. */
export function ExposureDoseCard({
  members,
  selectedMember,
  selectedMemberId,
  exposureData,
  onSelectMember,
}: ExposureDoseCardProps) {
  const afterWidth = Math.max(
    5,
    Math.min(
      100,
      Math.round((exposureData.doseAfter / Math.max(1, exposureData.doseBefore)) * 100),
    ),
  );

  return (
    <div className="space-y-4">
      <MemberFilterPills
        members={members}
        selectedMemberId={selectedMemberId}
        onSelectMember={onSelectMember}
      />
      <GlassCard className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">
              {t("impact.dose.title")} — {selectedMember.name}
            </h2>
            <p className="text-xs text-[var(--muted)]">{t("impact.dose.subtitle")}</p>
          </div>
          <ConfidenceChip level="medium" />
        </div>
        <DoseBarRow
          label={t("impact.dose.before")}
          valueUg={exposureData.doseBefore}
          percent={100}
          fillColor="var(--danger-text)"
        />
        <DoseBarRow
          label={t("impact.dose.after")}
          valueUg={exposureData.doseAfter}
          percent={afterWidth}
          fillColor="var(--success-text)"
        />
        <div className="pt-1 border-t border-[var(--glass-border)]">
          <p className="text-sm text-[var(--ink)]">
            <strong>{t("impact.dose.reduction", { pct: exposureData.pctDisplay.central })}</strong>{" "}
            {t("impact.dose.range", {
              low: exposureData.pctDisplay.range[0],
              high: exposureData.pctDisplay.range[1],
            })}
          </p>
          <p className="text-xs text-[var(--muted)] mt-0.5">{t("impact.dose.unit")}</p>
        </div>
        <DoseHowDetails ageBand={selectedMember.ageBand.replace("_", " ")} />
      </GlassCard>
    </div>
  );
}
