import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

const LEDGER_ITEMS = [
  { key: "clean_air_room", copyKey: "impact.ledger.item.cleanAir" },
  { key: "metro_commute", copyKey: "impact.ledger.item.metro" },
  { key: "no_wood_burn", copyKey: "impact.ledger.item.noBurn" },
  { key: "move_play", copyKey: "impact.ledger.item.movePlay" },
] as const;

interface WeeklyLedgerCardProps {
  checked: Record<string, boolean>;
  onToggle: (key: string) => void;
}

/** Render interactive weekly low-emission habit ledger checklist. */
export function WeeklyLedgerCard({ checked, onToggle }: WeeklyLedgerCardProps) {
  const activeCount = Object.values(checked).filter(Boolean).length;

  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--ink)]">{t("impact.ledger.title")}</h2>
        <span className="text-xs font-medium text-[var(--brand-strong)]">
          {t("impact.ledger.active", { count: activeCount })}
        </span>
      </div>
      <p className="text-xs text-[var(--muted)]">{t("empty.ledger")}</p>

      {LEDGER_ITEMS.map((item) => (
        <label
          key={item.key}
          className="flex items-center gap-3 p-2 rounded-[var(--r-control)] hover:bg-[var(--glass-2)] transition-colors cursor-pointer"
        >
          <input
            type="checkbox"
            checked={!!checked[item.key]}
            onChange={() => onToggle(item.key)}
            className="w-4 h-4 accent-[var(--brand)] rounded"
          />
          <span className="text-sm text-[var(--ink)] font-medium">{t(item.copyKey)}</span>
        </label>
      ))}
    </GlassCard>
  );
}
