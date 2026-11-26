// @req R-006, R-034, R-035
"use client";

import { GlassCard } from "@/ui/Glass";
import { useHomeData } from "@/features/home/useHomeData";
import { PurifierSizingCard } from "@/features/home/PurifierSizingCard";
import { IndoorScenariosCard } from "@/features/home/IndoorScenariosCard";
import { VentilationCard } from "@/features/home/VentilationCard";
import { t } from "@/copy/en";

export default function HomePage() {
  const data = useHomeData();
  const { room, pur, scenarios, vent } = data;

  return (
    <div className="space-y-4">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("home.title")}</h1>

      <GlassCard className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted)]">
            {t("home.room.dimensions", {
              length: room.length,
              width: room.width,
              height: room.height,
              vol: data.vol,
            })}
          </span>
          <span className="text-xs text-[var(--muted)] capitalize">
            {t("home.room.tightness", { tightness: room.tightness })}
          </span>
        </div>
      </GlassCard>

      <PurifierSizingCard pur={pur} />
      <IndoorScenariosCard
        roomName={room.name}
        outdoorMean={data.outdoorMean}
        scenarios={scenarios}
      />
      <VentilationCard vent={vent} />
    </div>
  );
}
