import { AGE_BANDS, AgeBandSchema, type AgeBand, type Member } from "@/domain/schema";
import { t } from "@/copy/en";

const AGE_LABELS: Record<AgeBand, string> = {
  infant: "Infant (< 1 yr)",
  toddler: "Toddler (1–2 yrs)",
  child_3_5: "Child (3–5 yrs)",
  child_6_10: "Child (6–10 yrs)",
  teen_11_15: "Teen (11–15 yrs)",
  teen_16_20: "Teen (16–20 yrs)",
  adult_21_40: "Adult (21–40 yrs)",
  adult_41_60: "Adult (41–60 yrs)",
  senior_61_80: "Senior (61–80 yrs)",
  senior_81_plus: "Senior (81+ yrs)",
};

function MemberFlagsPanel({
  member,
  onUpdate,
}: {
  member: Member;
  onUpdate: (id: string, updates: Partial<Member>) => void;
}) {
  return (
    <div>
      <span className="text-[var(--muted)] block mb-1">{t("setup.members.flags")}</span>
      <label className="flex items-center gap-1.5 cursor-pointer">
        <input
          type="checkbox"
          checked={member.sensitive.breathing}
          onChange={(e) =>
            onUpdate(member.id, { sensitive: { ...member.sensitive, breathing: e.target.checked } })
          }
          className="accent-[var(--brand)] rounded"
        />
        <span>{t("setup.flag.breathing")}</span>
      </label>
      <label className="flex items-center gap-1.5 cursor-pointer mt-1">
        <input
          type="checkbox"
          checked={member.sensitive.heart}
          onChange={(e) =>
            onUpdate(member.id, { sensitive: { ...member.sensitive, heart: e.target.checked } })
          }
          className="accent-[var(--brand)] rounded"
        />
        <span>{t("setup.flag.heart")}</span>
      </label>
    </div>
  );
}

/** Render a single household member editor row with nickname, age band, and sensitivity flags. */
export function MemberRowCard({
  member,
  canRemove,
  onRemove,
  onUpdate,
}: {
  member: Member;
  canRemove: boolean;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Member>) => void;
}) {
  const ageId = `member-${member.id}-age`;
  return (
    <div className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] space-y-2 border border-[var(--glass-border)]">
      <div className="flex items-center justify-between gap-2">
        <input
          type="text"
          value={member.name}
          onChange={(e) => onUpdate(member.id, { name: e.target.value })}
          aria-label={t("setup.members.nickname")}
          className="font-bold text-sm bg-transparent border-b border-transparent hover:border-[var(--glass-border)] focus:border-[var(--brand)] text-[var(--ink)] px-1"
          placeholder={t("setup.members.nickname")}
        />
        {canRemove && (
          <button
            onClick={() => onRemove(member.id)}
            className="text-xs text-[var(--danger-text)] hover:underline"
          >
            {t("setup.members.remove")}
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div>
          <label htmlFor={ageId} className="text-[var(--muted)] block mb-1">
            {t("setup.members.age")}
          </label>
          <select
            id={ageId}
            value={member.ageBand}
            onChange={(e) => {
              const parsed = AgeBandSchema.safeParse(e.target.value);
              if (parsed.success) onUpdate(member.id, { ageBand: parsed.data });
            }}
            className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] text-xs"
          >
            {AGE_BANDS.map((band) => (
              <option key={band} value={band}>
                {AGE_LABELS[band]}
              </option>
            ))}
          </select>
        </div>
        <MemberFlagsPanel member={member} onUpdate={onUpdate} />
      </div>
    </div>
  );
}
