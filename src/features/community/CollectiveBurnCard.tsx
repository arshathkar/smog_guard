import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { BurningSaving } from "@/engines/emissions";
import type { BurnMaterial } from "@/features/community/useCommunityPlan";
import { t } from "@/copy/en";

interface CollectiveBurnCardProps {
  households: number;
  burnMaterial: BurnMaterial;
  burning: BurningSaving;
  onHouseholdsChange: (val: number) => void;
  onMaterialChange: (val: BurnMaterial) => void;
}

function BurnControls({
  households,
  burnMaterial,
  onHouseholdsChange,
  onMaterialChange,
}: Omit<CollectiveBurnCardProps, "burning">) {
  return (
    <div className="grid grid-cols-2 gap-3 text-xs">
      <div>
        <label htmlFor="burn-households" className="text-[var(--muted)] block mb-1">
          {t("community.burn.households", { count: households })}
        </label>
        <input
          id="burn-households"
          type="range"
          min="5"
          max="200"
          step="5"
          value={households}
          onChange={(e) => onHouseholdsChange(parseInt(e.target.value, 10))}
          className="w-full accent-[var(--brand)]"
        />
      </div>
      <div>
        <label htmlFor="burn-material" className="text-[var(--muted)] block mb-1">
          {t("community.burn.materialLabel")}
        </label>
        <select
          id="burn-material"
          value={burnMaterial}
          onChange={(e) => onMaterialChange(e.target.value as BurnMaterial)}
          className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] capitalize"
        >
          <option value="wood">{t("community.burn.material.wood")}</option>
          <option value="leaves">{t("community.burn.material.leaves")}</option>
          <option value="waste">{t("community.burn.material.waste")}</option>
        </select>
      </div>
    </div>
  );
}

/** Render interactive collective open-burning savings calculator across household count and fuel type. */
export function CollectiveBurnCard({
  households,
  burnMaterial,
  burning,
  onHouseholdsChange,
  onMaterialChange,
}: CollectiveBurnCardProps) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[var(--ink)]">{t("community.burn.title")}</h2>
        <ConfidenceChip level="medium" />
      </div>

      <BurnControls
        households={households}
        burnMaterial={burnMaterial}
        onHouseholdsChange={onHouseholdsChange}
        onMaterialChange={onMaterialChange}
      />

      <div className="p-3 rounded bg-[var(--glass-2)] space-y-1">
        <p className="text-sm font-semibold text-[var(--ink)]">
          {t("community.burn.summary", { count: households, material: burnMaterial })}
        </p>
        <p className="text-sm text-[var(--success-text)] font-bold">
          {t("community.burn.avoids", { central: burning.central.toLocaleString() })}
        </p>
        <p className="text-xs text-[var(--muted)]">
          {t("community.burn.range", {
            low: burning.low.toLocaleString(),
            high: burning.high.toLocaleString(),
          })}
        </p>
      </div>
    </GlassCard>
  );
}
