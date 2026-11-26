import { GlassCard } from "@/ui/Glass";
import {
  COOKING_FUELS,
  HEATING_TYPES,
  TRANSPORT_MODES,
  TransportModeSchema,
  type Lifestyle,
} from "@/domain/schema";
import { t } from "@/copy/en";

interface StepLifestyleProps {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
  onBack: () => void;
  onFinish: () => void;
}

function CommuteSection({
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
          <label className="text-[var(--muted)] block mb-1">{t("setup.life.commuteMode")}</label>
          <select
            value={lifestyle.commute?.mode ?? "car"}
            onChange={(e) => {
              const parsed = TransportModeSchema.safeParse(e.target.value);
              if (!parsed.success) return;
              onChange({
                ...lifestyle,
                commute: {
                  ...(lifestyle.commute ?? { km: 15, daysPerWeek: 5, occupants: 1 }),
                  mode: parsed.data,
                },
              });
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
          <label className="text-[var(--muted)] block mb-1">{t("setup.life.commuteKm")}</label>
          <input
            type="number"
            min="0"
            value={lifestyle.commute?.km ?? 15}
            onChange={(e) =>
              onChange({
                ...lifestyle,
                commute: {
                  ...(lifestyle.commute ?? { mode: "car", daysPerWeek: 5, occupants: 1 }),
                  km: parseFloat(e.target.value) || 0,
                },
              })
            }
            className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)]"
          />
        </div>
      </div>
    </div>
  );
}

function RespiratorFlags({
  lifestyle,
  onChange,
}: {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
}) {
  return (
    <div className="p-2 space-y-1">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={lifestyle.hasRespirator}
          onChange={(e) => onChange({ ...lifestyle, hasRespirator: e.target.checked })}
          className="accent-[var(--brand)] rounded w-4 h-4"
        />
        <span className="font-medium text-[var(--ink)]">{t("setup.life.hasResp")}</span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer ml-6">
        <input
          type="checkbox"
          checked={lifestyle.fitChecked}
          onChange={(e) => onChange({ ...lifestyle, fitChecked: e.target.checked })}
          className="accent-[var(--brand)] rounded w-4 h-4"
        />
        <span className="text-[var(--muted)]">{t("setup.life.fitChecked")}</span>
      </label>
    </div>
  );
}

function FuelHeatingFields({
  lifestyle,
  onChange,
}: {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
}) {
  return (
    <>
      <div>
        <label className="text-[var(--muted)] block mb-1">{t("setup.life.cooking")}</label>
        <select
          value={lifestyle.cookingFuel}
          onChange={(e) =>
            onChange({
              ...lifestyle,
              cookingFuel: e.target.value as (typeof COOKING_FUELS)[number],
            })
          }
          className="w-full px-2.5 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] uppercase"
        >
          {COOKING_FUELS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-[var(--muted)] block mb-1">{t("setup.life.heating")}</label>
        <select
          value={lifestyle.heating}
          onChange={(e) =>
            onChange({ ...lifestyle, heating: e.target.value as (typeof HEATING_TYPES)[number] })
          }
          className="w-full px-2.5 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] capitalize"
        >
          {HEATING_TYPES.map((h) => (
            <option key={h} value={h}>
              {h.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

/** Step 4 of setup: configure cooking fuel, heating, commute mode, and respirator availability. */
export function StepLifestyle({ lifestyle, onChange, onBack, onFinish }: StepLifestyleProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-bold text-[var(--ink)]">{t("setup.life.title")}</h2>
      <p className="text-xs text-[var(--muted)]">{t("setup.life.desc")}</p>
      <div className="space-y-3 text-xs">
        <FuelHeatingFields lifestyle={lifestyle} onChange={onChange} />
        <CommuteSection lifestyle={lifestyle} onChange={onChange} />
        <RespiratorFlags lifestyle={lifestyle} onChange={onChange} />
      </div>
      <div className="flex justify-between pt-2 border-t border-[var(--glass-border)]">
        <button
          onClick={onBack}
          className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t("setup.back")}
        </button>
        <button
          onClick={onFinish}
          className="px-6 py-2.5 rounded-full text-sm font-bold bg-[var(--brand)] text-[var(--on-brand)] shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
        >
          {t("setup.finish")}
        </button>
      </div>
    </GlassCard>
  );
}
