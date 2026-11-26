import { GlassCard } from "@/ui/Glass";
import { MemberRowCard } from "@/features/setup/HouseholdMemberCard";
import type { Member } from "@/domain/schema";
import { t } from "@/copy/en";

interface StepHouseholdProps {
  members: Member[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Member>) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Step 2 of setup: add, remove, and configure household members and sensitivity flags. */
export function StepHousehold({
  members,
  onAdd,
  onRemove,
  onUpdate,
  onBack,
  onNext,
}: StepHouseholdProps) {
  return (
    <GlassCard className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[var(--ink)]">{t("setup.members.title")}</h2>
          <p className="text-xs text-[var(--muted)]">{t("setup.members.desc")}</p>
        </div>
        <button
          onClick={onAdd}
          disabled={members.length >= 8}
          className="px-3 py-1 text-xs font-semibold rounded-full border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] disabled:opacity-50 min-h-[32px]"
        >
          {t("setup.members.add")}
        </button>
      </div>
      <div className="space-y-3">
        {members.map((m) => (
          <MemberRowCard
            key={m.id}
            member={m}
            canRemove={members.length > 1}
            onRemove={onRemove}
            onUpdate={onUpdate}
          />
        ))}
      </div>
      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t("setup.back")}
        </button>
        <button
          onClick={onNext}
          className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--brand)] text-[var(--on-brand)] cursor-pointer"
        >
          {t("setup.members.next")}
        </button>
      </div>
    </GlassCard>
  );
}
