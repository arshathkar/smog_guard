// @req R-010, R-036, R-038
"use client";

import { GlassCard } from "@/ui/Glass";
import { useImpactData } from "@/features/impact/useImpactData";
import { ExposureDoseCard } from "@/features/impact/ExposureDoseCard";
import { CityEmissionsCard } from "@/features/impact/CityEmissionsCard";
import { WeeklyLedgerCard } from "@/features/impact/WeeklyLedgerCard";
import { t } from "@/copy/en";

export default function ImpactPage() {
  const impact = useImpactData();

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("impact.title")}</h1>

      <div className="grid grid-cols-2 gap-3" role="tablist" aria-label="Impact tracks">
        <button
          role="tab"
          aria-selected={impact.activeTab === "air"}
          onClick={() => impact.setActiveTab("air")}
          className={`text-left p-3 rounded-[var(--r-card)] transition-all min-h-[48px] ${
            impact.activeTab === "air"
              ? "glass-strong border-2 border-[var(--brand)] shadow-sm"
              : "glass-card opacity-70 hover:opacity-100"
          }`}
        >
          <h2 className="text-sm font-bold text-[var(--ink)]">{t("impact.track.air")}</h2>
          <p className="text-xs text-[var(--muted)]">{t("impact.track.airSub")}</p>
        </button>

        <button
          role="tab"
          aria-selected={impact.activeTab === "city"}
          onClick={() => impact.setActiveTab("city")}
          className={`text-left p-3 rounded-[var(--r-card)] transition-all min-h-[48px] ${
            impact.activeTab === "city"
              ? "glass-strong border-2 border-[var(--brand)] shadow-sm"
              : "glass-card opacity-70 hover:opacity-100"
          }`}
        >
          <h2 className="text-sm font-bold text-[var(--ink)]">{t("impact.track.city")}</h2>
          <p className="text-xs text-[var(--muted)]">{t("impact.track.citySub")}</p>
        </button>
      </div>

      {impact.activeTab === "air" && (
        <ExposureDoseCard
          members={impact.members}
          selectedMember={impact.member}
          selectedMemberId={impact.selectedMemberId}
          exposureData={impact.exposureData}
          onSelectMember={impact.setSelectedMemberId}
        />
      )}

      {impact.activeTab === "city" && (
        <CityEmissionsCard
          metro={impact.emissionsData.metro}
          carpool={impact.emissionsData.carpool}
          woodBurn={impact.emissionsData.woodBurn}
        />
      )}

      <GlassCard className="space-y-2 border-l-4 border-l-[var(--brand)]">
        <p className="text-sm text-[var(--ink)] leading-relaxed">
          <strong>{t("impact.scale")}</strong>
        </p>
        <p className="text-xs text-[var(--muted)]">{t("impact.notMean")}</p>
      </GlassCard>

      <WeeklyLedgerCard checked={impact.ledgerChecked} onToggle={impact.toggleLedger} />
    </div>
  );
}
