import { GlassCard } from "@/ui/Glass";
import { TIGHTNESS_VALUES, TightnessSchema, type Room } from "@/domain/schema";
import { t } from "@/copy/en";

interface StepRoomsProps {
  rooms: Room[];
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
  onBack: () => void;
  onNext: () => void;
}

function RoomDimensionsGrid({
  r,
  onUpdateRoom,
}: {
  r: Room;
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 text-xs">
      <div>
        <label htmlFor={`room-${r.id}-length`} className="text-[var(--muted)] block mb-1">
          {t("setup.room.length")}
        </label>
        <input
          id={`room-${r.id}-length`}
          type="number"
          step="0.5"
          min="1"
          value={r.length}
          onChange={(e) =>
            onUpdateRoom(r.id, { length: Math.max(1, parseFloat(e.target.value) || 4) })
          }
          className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)]"
        />
      </div>
      <div>
        <label htmlFor={`room-${r.id}-width`} className="text-[var(--muted)] block mb-1">
          {t("setup.room.width")}
        </label>
        <input
          id={`room-${r.id}-width`}
          type="number"
          step="0.5"
          min="1"
          value={r.width}
          onChange={(e) =>
            onUpdateRoom(r.id, { width: Math.max(1, parseFloat(e.target.value) || 4) })
          }
          className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)]"
        />
      </div>
      <div>
        <label htmlFor={`room-${r.id}-height`} className="text-[var(--muted)] block mb-1">
          {t("setup.room.height")}
        </label>
        <input
          id={`room-${r.id}-height`}
          type="number"
          step="0.2"
          min="2"
          value={r.height}
          onChange={(e) =>
            onUpdateRoom(r.id, { height: Math.max(2, parseFloat(e.target.value) || 3) })
          }
          className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)]"
        />
      </div>
    </div>
  );
}

function RoomAirControlsGrid({
  r,
  onUpdateRoom,
}: {
  r: Room;
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 text-xs">
      <div>
        <label htmlFor={`room-${r.id}-cadr`} className="text-[var(--muted)] block mb-1">
          {t("setup.room.cadrLabel")}
        </label>
        <input
          id={`room-${r.id}-cadr`}
          type="number"
          min="0"
          max="2000"
          value={r.purifierCadr ?? 0}
          onChange={(e) =>
            onUpdateRoom(r.id, { purifierCadr: Math.max(0, parseInt(e.target.value, 10) || 0) })
          }
          placeholder={t("setup.room.cadrPlaceholder")}
          className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] font-semibold"
        />
        <span className="text-[10px] text-[var(--muted)]">{t("setup.room.cadrHint")}</span>
      </div>
      <div>
        <label htmlFor={`room-${r.id}-tightness`} className="text-[var(--muted)] block mb-1">
          {t("setup.room.tightness")}
        </label>
        <select
          id={`room-${r.id}-tightness`}
          value={r.tightness}
          onChange={(e) => {
            const parsed = TightnessSchema.safeParse(e.target.value);
            if (parsed.success) onUpdateRoom(r.id, { tightness: parsed.data });
          }}
          className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] capitalize"
        >
          {TIGHTNESS_VALUES.map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>
        <span className="text-[10px] text-[var(--muted)]">{t("setup.room.tightnessHint")}</span>
      </div>
    </div>
  );
}

function RoomEditorCard({
  r,
  onUpdateRoom,
}: {
  r: Room;
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
}) {
  return (
    <div className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] space-y-3 border border-[var(--glass-border)]">
      <span className="font-bold text-sm text-[var(--ink)]">
        {r.name} ({t("setup.room.mainTag")})
      </span>
      <RoomDimensionsGrid r={r} onUpdateRoom={onUpdateRoom} />
      <RoomAirControlsGrid r={r} onUpdateRoom={onUpdateRoom} />
    </div>
  );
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
