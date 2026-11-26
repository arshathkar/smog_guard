import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import type { RankedActionItem } from "@/features/today/useTodayPlan";
import { t } from "@/copy/en";

interface ActionsListCardProps {
  topActions: RankedActionItem[];
  moreActions: RankedActionItem[];
  addedActions: Record<string, boolean>;
  onToggleAdd: (id: string) => void;
}

function TopActionItem({
  card,
  isAdded,
  onToggleAdd,
}: {
  card: RankedActionItem;
  isAdded: boolean;
  onToggleAdd: (id: string) => void;
}) {
  return (
    <GlassCard className="space-y-3 border-l-4 border-l-[var(--brand)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--ink)]">
            {card.rank}. {card.title}
          </h3>
          <p className="text-xs text-[var(--muted)] mt-0.5">{card.explanation}</p>
        </div>
        <button
          onClick={() => onToggleAdd(card.id)}
          className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors min-h-[32px] ${
            isAdded
              ? "text-[var(--on-brand)] bg-[var(--brand)]"
              : "text-[var(--brand-strong)] border border-[var(--brand)] hover:bg-[var(--glass-2)]"
          }`}
          aria-pressed={isAdded}
        >
          {isAdded ? t("today.added") : t("today.addDay")}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full status-info">
          {t("impact.track.air")}: {card.air}
        </span>
        {card.city && card.city !== "none" && (
          <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full status-success">
            {t("impact.track.city")}: {card.city}
          </span>
        )}
        <ConfidenceChip level={card.conf} />
      </div>
      <details className="text-xs text-[var(--brand-strong)]">
        <summary className="font-semibold cursor-pointer hover:underline">
          {t("impact.how")} ▾
        </summary>
        <div className="mt-1.5 p-2 rounded bg-[var(--glass-2)] text-[var(--muted)] space-y-1">
          <p>{t("today.rankScore", { score: card.score.toFixed(4) })}</p>
          <p>{t("today.rankBasis")}</p>
        </div>
      </details>
    </GlassCard>
  );
}

/** Render top ranked actions ("Do first") and expandable secondary actions list. */
export function ActionsListCard({
  topActions,
  moreActions,
  addedActions,
  onToggleAdd,
}: ActionsListCardProps) {
  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)]">{t("today.doFirst")}</h2>
          <span className="text-xs font-semibold text-[var(--muted)]">{t("today.rankedBy")}</span>
        </div>
        {topActions.map((card) => (
          <TopActionItem
            key={card.id}
            card={card}
            isAdded={!!addedActions[card.id]}
            onToggleAdd={onToggleAdd}
          />
        ))}
      </div>

      <details className="space-y-3">
        <summary className="text-sm font-bold text-[var(--brand-strong)] cursor-pointer hover:underline py-1">
          {t("today.moreActions", { count: moreActions.length })}
        </summary>
        <div className="space-y-3 pt-2">
          {moreActions.map((card) => {
            const isAdded = !!addedActions[card.id];
            return (
              <GlassCard key={card.id} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold text-[var(--ink)]">
                    {card.rank}. {card.title}
                  </h4>
                  <button
                    onClick={() => onToggleAdd(card.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors min-h-[30px] ${
                      isAdded
                        ? "text-[var(--on-brand)] bg-[var(--brand)]"
                        : "text-[var(--brand-strong)] border border-[var(--brand)] hover:bg-[var(--glass-2)]"
                    }`}
                  >
                    {isAdded ? t("today.added") : t("today.addShort")}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--muted)]">{card.air}</span>
                  <ConfidenceChip level={card.conf} />
                </div>
              </GlassCard>
            );
          })}
        </div>
      </details>
    </>
  );
}
