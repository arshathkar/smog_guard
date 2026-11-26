// @req R-003, R-038, R-039, F7
"use client";

import { GlassCard } from "@/ui/Glass";
import { useCommunityPlan, type CommunityType } from "@/features/community/useCommunityPlan";
import { CommunityPlanCard } from "@/features/community/CommunityPlanCard";
import { SchoolActivitiesCard } from "@/features/community/SchoolActivitiesCard";
import { CollectiveBurnCard } from "@/features/community/CollectiveBurnCard";
import { NoticeGeneratorCard } from "@/features/community/NoticeGeneratorCard";
import { t } from "@/copy/en";

const COMMUNITY_TYPES: readonly [CommunityType, string][] = [
  ["housing", "community.type.housing_society"],
  ["school", "community.type.school"],
  ["workplace", "community.type.workplace"],
];

export default function CommunityPage() {
  const plan = useCommunityPlan();

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-12">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("community.title")}</h1>

      <div className="flex gap-2" role="tablist" aria-label="Community Type">
        {COMMUNITY_TYPES.map(([key, labelKey]) => (
          <button
            key={key}
            role="tab"
            aria-selected={plan.communityType === key}
            onClick={() => plan.setCommunityType(key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold min-h-[36px] transition-colors ${
              plan.communityType === key
                ? "text-[var(--on-brand)] bg-[var(--brand)]"
                : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
            }`}
          >
            {t(labelKey)}
          </button>
        ))}
      </div>

      <CommunityPlanCard catLabel={plan.catLabel} />

      {plan.communityType === "school" && (
        <SchoolActivitiesCard rows={plan.data.schoolRows} category={plan.data.aqi.category} />
      )}

      <GlassCard className="space-y-2">
        <h2 className="text-base font-bold text-[var(--ink)]">{t("community.room.title")}</h2>
        <p className="text-sm text-[var(--ink)]">
          {t("community.room.result", { each: "4.8", n: plan.data.roomPlan.units, cadr: 240 })}
        </p>
        <p className="text-xs text-[var(--muted)]">
          {t("community.room.achNote", { ach: plan.data.roomPlan.eACH })}
        </p>
      </GlassCard>

      <CollectiveBurnCard
        households={plan.households}
        burnMaterial={plan.burnMaterial}
        burning={plan.data.burning}
        onHouseholdsChange={plan.setHouseholds}
        onMaterialChange={plan.setBurnMaterial}
      />

      <NoticeGeneratorCard
        drafting={plan.noticeDrafting}
        notice={plan.notice}
        copiedKey={plan.copiedKey}
        onDraft={plan.handleDraftNotice}
        onCopy={plan.handleCopy}
      />
    </div>
  );
}
