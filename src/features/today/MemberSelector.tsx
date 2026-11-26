import type { MemberToday } from "@/domain/use-today";
import { t } from "@/copy/en";

interface MemberSelectorProps {
  members: MemberToday[];
  selectedIdx: number;
  onSelect: (idx: number) => void;
}

/** Render pill bar filtering Today's advisory and ranked actions by household member. */
export function MemberSelector({ members, selectedIdx, onSelect }: MemberSelectorProps) {
  const options = [
    { label: t("today.members.everyone"), idx: 0 },
    ...members.map((m, i) => ({
      label: `${m.member.name}${m.isSensitive ? " *" : ""}`,
      idx: i + 1,
    })),
  ];

  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] block">
        {t("today.member.label")}
      </label>
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="radiogroup"
        aria-label={t("a11y.member.filter")}
      >
        {options.map((btn) => (
          <button
            key={btn.idx}
            role="radio"
            aria-checked={selectedIdx === btn.idx}
            onClick={() => onSelect(btn.idx)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
              selectedIdx === btn.idx
                ? "bg-[var(--brand)] text-[var(--on-brand)]"
                : "text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--glass-border)]"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
