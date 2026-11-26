import { GlassCard } from "@/ui/Glass";
import { COMMUTE_GUIDANCE } from "@/engines/advice";
import type { Category } from "@/domain/schema";
import { t } from "@/copy/en";

const DECISION_META = {
  go_ahead: { cls: "status-success", key: "community.school.go" },
  cut_back: { cls: "status-warning", key: "community.school.cut" },
  indoors: { cls: "status-danger", key: "community.school.indoors" },
} as const;

interface SchoolActivitiesCardProps {
  rows: { activity: string; decision: keyof typeof DECISION_META }[];
  category: Category;
}

/** Render MoHFW-aligned school activity decisions and commute guidance for the active NAQI band. */
export function SchoolActivitiesCard({ rows, category }: SchoolActivitiesCardProps) {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-bold text-[var(--ink)]">{t("community.school.title")}</h2>
      <div className="divide-y divide-[var(--glass-border)]">
        {rows.map((row) => {
          const meta = DECISION_META[row.decision];
          return (
            <div key={row.activity} className="flex items-center justify-between py-2 gap-3">
              <span className="text-sm text-[var(--ink)] font-medium">{row.activity}</span>
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded-full shrink-0 ${meta.cls}`}
              >
                {row.decision === "go_ahead"
                  ? "Go ahead"
                  : row.decision === "cut_back"
                    ? "Cut back"
                    : t("community.school.indoors")}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[var(--muted)] pt-1">
        {t("community.commuteNote", { guidance: COMMUTE_GUIDANCE[category] })}
      </p>
    </GlassCard>
  );
}
