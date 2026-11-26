import { COOKING_FUELS, HEATING_TYPES, type Lifestyle } from "@/domain/schema";
import { t } from "@/copy/en";

/** Render respirator availability and fit-check checkboxes in setup Step 4. */
export function RespiratorFlags({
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

/** Render household cooking fuel and winter space-heating selectors in setup Step 4. */
export function FuelHeatingFields({
  lifestyle,
  onChange,
}: {
  lifestyle: Lifestyle;
  onChange: (next: Lifestyle) => void;
}) {
  return (
    <>
      <div>
        <label htmlFor="life-cooking-fuel" className="text-[var(--muted)] block mb-1">
          {t("setup.life.cooking")}
        </label>
        <select
          id="life-cooking-fuel"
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
        <label htmlFor="life-heating-type" className="text-[var(--muted)] block mb-1">
          {t("setup.life.heating")}
        </label>
        <select
          id="life-heating-type"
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
