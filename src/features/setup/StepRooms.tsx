import { GlassCard } from "@/ui/Glass";
import { RoomEditorCard } from "@/features/setup/RoomEditorCard";
import type { Room } from "@/domain/schema";
import { t } from "@/copy/en";

interface StepRoomsProps {
  rooms: Room[];
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Step 3 of setup: configure room dimensions, envelope tightness, and purifier CADR. */
export function StepRooms({ rooms, onUpdateRoom, onBack, onNext }: StepRoomsProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-bold text-[var(--ink)]">{t("setup.room.title")}</h2>
      <p className="text-xs text-[var(--muted)]">{t("setup.room.desc")}</p>
      {rooms.map((r) => (
        <RoomEditorCard key={r.id} r={r} onUpdateRoom={onUpdateRoom} />
      ))}
      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t("setup.back")}
        </button>
        <button
          onClick={onNext}
          className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--brand)] text-[var(--on-brand)] cursor-pointer"
        >
          {t("setup.room.next")}
        </button>
      </div>
    </GlassCard>
  );
}
