import type { ProposedOp } from "@/ui/ask/types";
import { t } from "@/copy/en";

interface AskOpPreviewProps {
  ops: ProposedOp[];
  onApply: (op: ProposedOp) => void;
}

function describeOp(op: ProposedOp): string {
  if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
    return `${op.op} (${op.cadrM3h} m³/h)`;
  }
  if (op.op === "ADD_MEMBER" && op.ageBand) {
    return `${op.op} (${String(op.ageBand)})`;
  }
  if (op.op === "SET_ROOM_TIGHTNESS" && op.tightness) {
    return `${op.op} (${String(op.tightness)})`;
  }
  return op.op;
}

/** Render interactive preview buttons to apply AI-proposed store actions one tap at a time. */
export function AskOpPreview({ ops, onApply }: AskOpPreviewProps) {
  if (ops.length === 0) return null;

  return (
    <div className="mt-3 p-2.5 bg-[var(--surface-solid)] rounded-xl border border-[var(--brand)]/30 space-y-2">
      <span className="text-xs font-bold text-[var(--brand-strong)] block">
        {t("ask.preview.title")}
      </span>
      {ops.map((op, opIdx) => (
        <div
          key={`${op.op}-${opIdx}`}
          className="flex items-center justify-between text-xs p-1.5 rounded bg-[var(--glass-2)] gap-2"
        >
          <span className="font-mono font-semibold truncate">{describeOp(op)}</span>
          <button
            onClick={() => onApply(op)}
            className="px-3 py-1 rounded-full bg-[var(--brand)] text-[var(--on-brand)] font-bold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          >
            {t("ask.preview.apply")}
          </button>
        </div>
      ))}
    </div>
  );
}
