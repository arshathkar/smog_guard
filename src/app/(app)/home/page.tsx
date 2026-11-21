// @req R-006, R-034, R-035
"use client";

import { useMemo } from "react";
import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { SAMPLE_PM25 } from "@/data/sample-day";
import { SAMPLE_ROOM, SAMPLE_ROOM_VOLUME } from "@/data/sample-household";
import { purifierSizing } from "@/engines/purifier";
import { simulateIndoor, type IndoorConfig } from "@/engines/indoor";
import { ventilationAdvisor } from "@/engines/windows";
import { t } from "@/copy/en";

import { useStore } from "@/domain/store";
import { roomVolume } from "@/domain/schema";

function useHomeData() {
  const storeRooms = useStore((s) => s.rooms);

  return useMemo(() => {
    const room = storeRooms.length > 0 ? storeRooms[0] : SAMPLE_ROOM;
    const vol = roomVolume(room);
    const pur = purifierSizing(room.purifierCadr ?? 0, vol);

    // Run indoor model for three scenarios
    const todayPM25 = [...SAMPLE_PM25.today];
    const indoorConfig: IndoorConfig = {
      volumeM3: vol,
      tightness: room.tightness,
      purifierCadr: room.purifierCadr ?? 0,
    };

    // Scenario 1: As-is (windows open at specified hours, purifier on)
    const asIs = simulateIndoor(todayPM25, room.windowsOpenHours, room.purifierOnHours, indoorConfig, "central");
    const asIsLow = simulateIndoor(todayPM25, room.windowsOpenHours, room.purifierOnHours, indoorConfig, "conservative");
    const asIsHigh = simulateIndoor(todayPM25, room.windowsOpenHours, room.purifierOnHours, indoorConfig, "optimistic");

    // Scenario 2: Windows closed all day, no purifier
    const noPurConfig: IndoorConfig = { ...indoorConfig, purifierCadr: 0 };
    const closed = simulateIndoor(todayPM25, [], [], noPurConfig, "central");
    const closedLow = simulateIndoor(todayPM25, [], [], noPurConfig, "conservative");
    const closedHigh = simulateIndoor(todayPM25, [], [], noPurConfig, "optimistic");

    // Scenario 3: Closed + purifier
    const purified = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "central");
    const purifiedLow = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "conservative");
    const purifiedHigh = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "optimistic");

    // Compute day mean for each
    const dayMean = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    // Ventilation advisor
    const vent = ventilationAdvisor(todayPM25, closed);

    const outdoorMean = Math.round(todayPM25.reduce((a, b) => a + b, 0) / 24);

    return {
      room,
      vol,
      pur,
      outdoorMean,
      scenarios: [
        {
          label: `As you use it (windows open morning & evening)`,
          central: dayMean(asIs),
          range: `${dayMean(asIsHigh)}–${dayMean(asIsLow)}`,
        },
        {
          label: "Windows closed all day",
          central: dayMean(closed),
          range: `${dayMean(closedHigh)}–${dayMean(closedLow)}`,
        },
        {
          label: "Closed + purifier",
          central: dayMean(purified),
          range: `${dayMean(purifiedHigh)}–${dayMean(purifiedLow)}`,
        },
      ],
      vent,
    };
  }, [storeRooms]);
}

const TIER_LABELS: Record<string, string> = {
  too_small: "Too small for this room",
  partial: "Helps, but small for this room",
  recommended: "Right size for this room",
  smoke_grade: "Strong enough for smoke",
};

const TIER_COLORS: Record<string, string> = {
  too_small: "var(--danger-text)",
  partial: "var(--warning-text)",
  recommended: "var(--success-text)",
  smoke_grade: "var(--success-text)",
};

export default function HomePage() {
  const data = useHomeData();
  const { room, pur, scenarios, vent } = data;

  const barWidth = Math.min(100, (pur.eACH / 10) * 100);
  const tierLabel = TIER_LABELS[pur.tier] ?? pur.tier;

  return (
    <div className="space-y-4">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("home.title")}</h1>

      <GlassCard className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted)]">
            {room.length} × {room.width} × {room.height} m ({data.vol} m³)
          </span>
          <span className="text-xs text-[var(--muted)] capitalize">{room.tightness} tightness</span>
        </div>
      </GlassCard>

      {/* Purifier Sizing */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">
          {t("purifier.each", { each: pur.eACH.toFixed(1) })}
        </h2>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold tabular-nums text-[var(--ink)]">{pur.eACH.toFixed(1)}</span>
          <span className="text-sm text-[var(--muted)]">air changes per hour</span>
        </div>
        <div className="relative h-3 rounded-full overflow-hidden" style={{ backgroundColor: "var(--glass-2)" }}>
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all"
            style={{ width: `${barWidth}%`, backgroundColor: TIER_COLORS[pur.tier] }}
          />
          {/* Tier markers */}
          <div className="absolute inset-y-0 left-[20%] w-0.5 bg-[var(--ink)] opacity-20" title="2.0" />
          <div className="absolute inset-y-0 left-[48%] w-0.5 bg-[var(--ink)] opacity-20" title="4.8" />
          <div className="absolute inset-y-0 left-[75%] w-0.5 bg-[var(--ink)] opacity-20" title="7.5" />
        </div>
        <div className="flex justify-between text-xs text-[var(--muted)]">
          <span>Too small</span><span>Partial</span><span>Recommended</span>
          <span className="font-semibold" style={{ color: TIER_COLORS[pur.tier] }}>
            {tierLabel}
          </span>
        </div>
        <p className="text-sm text-[var(--muted)]">
          {t("purifier.maxRoom", { volume: pur.maxVolumeFor4_8 })}{" "}
          {t("purifier.need", { cadr: pur.neededCADR4_8 })}
        </p>
        <ConfidenceChip level="high" />
      </GlassCard>

      {/* Indoor Air */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">
          {t("home.model.title", { room: room.name })}
        </h2>
        <p className="text-sm text-[var(--muted)]">Today (outdoor mean {data.outdoorMean} µg/m³):</p>
        {scenarios.map((s) => (
          <div key={s.label} className="flex items-center justify-between p-2 rounded-[var(--r-control)]" style={{ backgroundColor: "var(--glass-2)" }}>
            <span className="text-sm text-[var(--ink)] flex-1">{s.label}</span>
            <div className="text-right">
              <span className="text-lg font-bold tabular-nums text-[var(--ink)]">{s.central}</span>
              <span className="text-xs text-[var(--muted)] ml-1">µg/m³</span>
              <div className="text-xs text-[var(--muted)]">range {s.range}</div>
            </div>
          </div>
        ))}
        <ConfidenceChip level="medium" />
        <details className="text-xs text-[var(--brand-strong)]">
          <summary className="font-medium cursor-pointer hover:underline">{t("impact.how")} ▾</summary>
          <p className="mt-1 text-[var(--muted)]">{t("home.model.help")}</p>
        </details>
      </GlassCard>

      {/* Ventilation */}
      <GlassCard className="space-y-2">
        <h2 className="text-base font-semibold text-[var(--ink)]">Airing the room today</h2>
        <span
          className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full"
          style={{
            backgroundColor: vent.state === "recommended" ? "var(--success-bg)" : "var(--warning-bg)",
            color: vent.state === "recommended" ? "var(--success-text)" : "var(--warning-text)",
          }}
        >
          {vent.state === "recommended" ? "A short airing is fine" : "Only if you must"}
        </span>
        <p className="text-sm text-[var(--ink)]">
          {vent.state === "recommended"
            ? t("vent.recommended", { window: "12:00–16:00" })
            : t("vent.onlyIfMust", { hour: `${vent.hour}:00` })
          }
          {" "}Outdoor {vent.outdoorPM25} µg/m³ against indoor {vent.indoorEstimate} µg/m³.
        </p>
      </GlassCard>
    </div>
  );
}
