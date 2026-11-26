import { GlassCard } from "@/ui/Glass";
import { CategoryChip, ConfidenceChip, type AqiCategory } from "@/ui/Chip";
import { t } from "@/copy/en";

/** Render community action checklist tagged with current NAQI category and owners. */
export function CommunityPlanCard({ catLabel }: { catLabel: string }) {
  const items = [
    {
      action: "No night fires: provide electric heaters for guards and staff",
      owner: t("community.owner.committee"),
    },
    { action: "Indoor assembly and physical education only", owner: t("community.owner.school") },
    {
      action: "Cancel morning and late-evening outdoor group walks",
      owner: t("community.owner.residents"),
    },
    {
      action: "Keep windows closed except for brief afternoon airing (12:00–16:00)",
      owner: t("community.owner.residents"),
    },
    { action: "Open the clean-air community room", owner: t("community.owner.committee") },
    {
      action: "Provide fitted N95 respirators for outdoor maintenance staff",
      owner: t("community.owner.committee"),
    },
    {
      action: "Send automated smog advisory notice to residents",
      owner: t("community.owner.committee"),
    },
  ];

  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-[var(--ink)]">
            {t("community.plan.title", { cat: catLabel })}
          </h2>
          <CategoryChip category={catLabel as AqiCategory} />
        </div>
        <ConfidenceChip level="high" />
      </div>

      {items.map((item, i) => (
        <div key={item.action} className="flex items-start gap-2.5 py-1">
          <span className="text-xs font-bold text-[var(--brand-strong)] w-5 shrink-0 pt-0.5">
            {i + 1}.
          </span>
          <div>
            <p className="text-sm text-[var(--ink)] font-medium">{item.action}</p>
            <span className="text-xs text-[var(--muted)]">{item.owner}</span>
          </div>
        </div>
      ))}
    </GlassCard>
  );
}
