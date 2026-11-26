import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { ProgressBar } from "@/ui/ProgressBar";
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

function MemberFilterPills({
  members,
  selectedMemberId,
  onSelectMember,
}: {
  members: Member[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
}) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1"
      role="radiogroup"
      aria-label={t("a11y.member.filter")}
    >
      {members.map((m) => (
        <button
          key={m.id}
          role="radio"
          aria-checked={selectedMemberId === m.id}
          onClick={() => onSelectMember(m.id)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
            selectedMemberId === m.id
              ? "bg-[var(--brand)] text-[var(--on-brand)]"
              : "text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--glass-border)]"
          }`}
        >
          {m.name} ({m.ageBand.replace("_", " ")})
        </button>
      ))}
    </div>
  );
}

function DoseBarRow({
  label,
  valueUg,
  percent,
  fillColor,
}: {
  label: string;
  valueUg: number;
  percent: number;
  fillColor: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="font-bold tabular-nums text-[var(--ink)]">
          {valueUg.toLocaleString()} µg
        </span>
      </div>
      <ProgressBar
        percent={percent}
        fillColor={fillColor}
        label={`${label}: ${valueUg} µg`}
        heightClass="h-4"
      />
    </div>
  );
}

function DoseHowDetails({ ageBand }: { ageBand: string }) {
  return (
    <details className="text-xs text-[var(--brand-strong)] pt-1">
      <summary className="font-semibold cursor-pointer hover:underline">
        {t("impact.how")} ▾
      </summary>
      <div className="mt-2 text-[var(--muted)] space-y-1.5 bg-[var(--glass-2)] p-3 rounded-[var(--r-control)]">
        <p>{t("impact.how.help")}</p>
        <p>{t("impact.how.details", { ageBand })}</p>
        <p className="text-[11px] text-[var(--muted)]">{t("impact.how.status")}</p>
      </div>
    </details>
  );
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
