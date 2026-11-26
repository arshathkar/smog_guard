import { ProgressBar } from "@/ui/ProgressBar";
import type { Member } from "@/domain/schema";
import { t } from "@/copy/en";

/** Render radio pill selector for choosing a household member on the impact dose card. */
export function MemberFilterPills({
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

/** Render a labeled inhaled PM2.5 progress bar row in micrograms. */
export function DoseBarRow({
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

/** Render collapsible calculation methodology details for inhaled dose estimates. */
export function DoseHowDetails({ ageBand }: { ageBand: string }) {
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
