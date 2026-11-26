import { TRANSPORT_MODES, TransportModeSchema, type Lifestyle } from "@/domain/schema";
import { t } from "@/copy/en";

function updateCommute(
  lifestyle: Lifestyle,
  patch: Partial<NonNullable<Lifestyle["commute"]>>,
): Lifestyle {
  return {
    ...lifestyle,
    commute: {
      ...(lifestyle.commute ?? { mode: "car", km: 15, daysPerWeek: 5, occupants: 1 }),
      ...patch,
    },
  };
}

/** Render commute travel mode and daily distance fields in setup Step 4. */
export function CommuteSection({
  lifestyle,
  onChange,
}: {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
}) {
  return (
    <div className="p-3 rounded bg-[var(--glass-2)] space-y-2">
      <span className="font-semibold text-[var(--ink)] block">{t("setup.life.commute")}</span>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="life-commute-mode" className="text-[var(--muted)] block mb-1">
            {t("setup.life.commuteMode")}
          </label>
          <select
            id="life-commute-mode"
            value={lifestyle.commute?.mode ?? "car"}
            onChange={(e) => {
              const parsed = TransportModeSchema.safeParse(e.target.value);
              if (parsed.success) onChange(updateCommute(lifestyle, { mode: parsed.data }));
            }}
            className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] capitalize"
          >
            {TRANSPORT_MODES.map((m) => (
              <option key={m} value={m}>
                {m.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="life-commute-km" className="text-[var(--muted)] block mb-1">
            {t("setup.life.commuteKm")}
          </label>
          <input
            id="life-commute-km"
            type="number"
            min="0"
            value={lifestyle.commute?.km ?? 15}
            onChange={(e) =>
              onChange(updateCommute(lifestyle, { km: parseFloat(e.target.value) || 0 }))
            }
            className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)]"
          />
        </div>
      </div>
    </div>
  );
}
