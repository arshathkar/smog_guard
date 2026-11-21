// @req R-010, R-036, R-038
"use client";

import { useState, useMemo } from "react";
import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { t } from "@/copy/en";
import { useStore } from "@/domain/store";
import { SAMPLE_MEMBERS, SAMPLE_ROOM, SAMPLE_ROOM_VOLUME } from "@/data/sample-household";
import { SAMPLE_PM25 } from "@/data/sample-day";
import { simulateIndoor, type IndoorConfig } from "@/engines/indoor";
import { computeDose, percentChange, formatPercentDisplay } from "@/engines/exposure";
import { transportSaving, carpoolSaving, burningSaving } from "@/engines/emissions";
import type { Member } from "@/domain/schema";

export default function ImpactPage() {
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const lifestyle = useStore((s) => s.lifestyle);

  const members: Member[] = storeMembers.length > 0 ? storeMembers : SAMPLE_MEMBERS;
  const room = storeRooms.length > 0 ? storeRooms[0] : SAMPLE_ROOM;
  const roomVol = room ? room.length * room.width * room.height : SAMPLE_ROOM_VOLUME;

  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id ?? "aarav");
  const [activeTab, setActiveTab] = useState<"air" | "city">("air");
  const [ledgerChecked, setLedgerChecked] = useState<Record<string, boolean>>({
    "clean_air_room": true,
    "metro_commute": true,
    "no_wood_burn": true,
  });

  const member = members.find((m) => m.id === selectedMemberId) ?? members[0];

  // Compute exposure dose before vs after
  const exposureData = useMemo(() => {
    const todayPM25 = [...SAMPLE_PM25.today];

    const indoorConfig: IndoorConfig = {
      volumeM3: roomVol,
      tightness: room.tightness,
      purifierCadr: room.purifierCadr ?? 240,
    };

    // Scenario Before: windows open as-is, no purifier
    const beforeConfig: IndoorConfig = { ...indoorConfig, purifierCadr: 0 };
    const indoorBeforeCentral = simulateIndoor(todayPM25, room.windowsOpenHours, [], beforeConfig, "central");

    // Scenario After: windows closed, purifier on
    const indoorAfterCentral = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "central");
    const indoorAfterConservative = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "conservative");
    const indoorAfterOptimistic = simulateIndoor(todayPM25, [], room.purifierOnHours, indoorConfig, "optimistic");

    const blocks = member.blocks && member.blocks.length > 0 ? member.blocks : SAMPLE_MEMBERS[0].blocks;

    // Dose Before
    const doseBefore = computeDose(member, blocks, {
      outdoorPM25: todayPM25,
      indoorPM25: indoorBeforeCentral,
      nonHomeRatio: 0.55,
    });

    // Dose After (central, conservative, optimistic)
    const doseAfterCentral = computeDose(member, blocks, {
      outdoorPM25: todayPM25,
      indoorPM25: indoorAfterCentral,
      nonHomeRatio: 0.55,
      maskEffect: 0.70,
      hasRespirator: lifestyle.hasRespirator,
      fitChecked: lifestyle.fitChecked,
    });

    const doseAfterCons = computeDose(member, blocks, {
      outdoorPM25: todayPM25,
      indoorPM25: indoorAfterConservative,
      nonHomeRatio: 0.65,
      maskEffect: 0.50,
      hasRespirator: lifestyle.hasRespirator,
      fitChecked: lifestyle.fitChecked,
    });

    const doseAfterOpt = computeDose(member, blocks, {
      outdoorPM25: todayPM25,
      indoorPM25: indoorAfterOptimistic,
      nonHomeRatio: 0.45,
      maskEffect: 0.85,
      hasRespirator: lifestyle.hasRespirator,
      fitChecked: lifestyle.fitChecked,
    });

    const pctCentral = percentChange(doseBefore.totalDose, doseAfterCentral.totalDose);
    const pctLow = percentChange(doseBefore.totalDose, doseAfterCons.totalDose);
    const pctHigh = percentChange(doseBefore.totalDose, doseAfterOpt.totalDose);

    const formatted = formatPercentDisplay(pctCentral, pctLow, pctHigh);

    return {
      doseBefore: doseBefore.totalDose,
      doseAfter: doseAfterCentral.totalDose,
      pctDisplay: formatted,
      blocks: doseAfterCentral.blocks,
    };
  }, [member, room, roomVol, lifestyle]);

  // Emissions data
  const emissionsData = useMemo(() => {
    const kmPerWeek = lifestyle.commute?.km ? lifestyle.commute.km * 2 * (lifestyle.commute.daysPerWeek ?? 5) : 150;
    const metro = transportSaving("car", "metro", kmPerWeek);
    const carpool = carpoolSaving(kmPerWeek, 1, 3);
    const woodBurn = burningSaving("wood", 3);
    return { metro, carpool, woodBurn };
  }, [lifestyle]);

  const toggleLedger = (key: string) => {
    setLedgerChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const beforeWidth = 100;
  const afterWidth = Math.max(5, Math.min(100, Math.round((exposureData.doseAfter / Math.max(1, exposureData.doseBefore)) * 100)));

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("impact.title")}</h1>

      {/* Two track tabs */}
      <div className="grid grid-cols-2 gap-3" role="tablist" aria-label="Impact tracks">
        <button
          role="tab"
          aria-selected={activeTab === "air"}
          onClick={() => setActiveTab("air")}
          className={`text-left p-3 rounded-[var(--r-card)] transition-all min-h-[48px] ${
            activeTab === "air"
              ? "glass-strong border-2 border-[var(--brand)] shadow-sm"
              : "glass-card opacity-70 hover:opacity-100"
          }`}
        >
          <h2 className="text-sm font-bold text-[var(--ink)]">{t("impact.track.air")}</h2>
          <p className="text-xs text-[var(--muted)]">What your family breathes</p>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "city"}
          onClick={() => setActiveTab("city")}
          className={`text-left p-3 rounded-[var(--r-card)] transition-all min-h-[48px] ${
            activeTab === "city"
              ? "glass-strong border-2 border-[var(--brand)] shadow-sm"
              : "glass-card opacity-70 hover:opacity-100"
          }`}
        >
          <h2 className="text-sm font-bold text-[var(--ink)]">{t("impact.track.city")}</h2>
          <p className="text-xs text-[var(--muted)]">Emissions you avoid</p>
        </button>
      </div>

      {activeTab === "air" && (
        <div className="space-y-4">
          {/* Member Picker */}
          <div className="flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label="Select family member">
            {members.map((m) => (
              <button
                key={m.id}
                role="radio"
                aria-checked={selectedMemberId === m.id}
                onClick={() => setSelectedMemberId(m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                  selectedMemberId === m.id
                    ? "text-[var(--on-brand)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--glass-border)]"
                }`}
                style={selectedMemberId === m.id ? { backgroundColor: "var(--brand)" } : {}}
              >
                {m.name} ({m.ageBand.replace("_", " ")})
              </button>
            ))}
          </div>

          {/* Exposure Dose Card */}
          <GlassCard className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[var(--ink)]">
                  {t("impact.dose.title")} — {member.name}
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Comparing habitual day vs closing up and running the air purifier
                </p>
              </div>
              <ConfidenceChip level="medium" />
            </div>

            {/* Before bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--muted)]">{t("impact.dose.before")}</span>
                <span className="font-bold tabular-nums text-[var(--ink)]">
                  {exposureData.doseBefore.toLocaleString()} µg
                </span>
              </div>
              <div className="h-4 rounded-full overflow-hidden" style={{ backgroundColor: "var(--glass-2)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${beforeWidth}%`, backgroundColor: "var(--danger-text)" }}
                />
              </div>
            </div>

            {/* After bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--muted)]">{t("impact.dose.after")}</span>
                <span className="font-bold tabular-nums text-[var(--ink)]">
                  {exposureData.doseAfter.toLocaleString()} µg
                </span>
              </div>
              <div className="h-4 rounded-full overflow-hidden" style={{ backgroundColor: "var(--glass-2)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${afterWidth}%`, backgroundColor: "var(--success-text)" }}
                />
              </div>
            </div>

            <div className="pt-1 border-t border-[var(--glass-border)]">
              <p className="text-sm text-[var(--ink)]">
                <strong>About {exposureData.pctDisplay.central}% lower</strong> (range {exposureData.pctDisplay.range[0]}–{exposureData.pctDisplay.range[1]}%)
              </p>
              <p className="text-xs text-[var(--muted)] mt-0.5">{t("impact.dose.unit")}</p>
            </div>

            <details className="text-xs text-[var(--brand-strong)] pt-1">
              <summary className="font-semibold cursor-pointer hover:underline">
                {t("impact.how")} ▾
              </summary>
              <div className="mt-2 text-[var(--muted)] space-y-1.5 bg-[var(--glass-2)] p-3 rounded-[var(--r-control)]">
                <p>{t("impact.how.help")}</p>
                <p>
                  Calculated using EPA breathing rates for {member.ageBand.replace("_", " ")}, simulated indoor concentrations, and activity patterns across 24 hours.
                </p>
                <p className="text-[11px] text-[var(--muted)]">Status: verified factors + single-zone indoor mass balance.</p>
              </div>
            </details>
          </GlassCard>
        </div>
      )}

      {activeTab === "city" && (
        <div className="space-y-4">
          {/* Commute emissions */}
          <GlassCard className="space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">Commute alternatives</h2>
                <p className="text-xs text-[var(--muted)]">Metro & ride-sharing emissions avoided</p>
              </div>
              <ConfidenceChip level="high" />
            </div>
            <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
              <p className="text-sm font-semibold text-[var(--ink)]">Metro 3 days a week</p>
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full"
                  style={{ backgroundColor: "var(--success-bg)", color: "var(--success-text)" }}
                >
                  Saves {emissionsData.metro.central} kg CO₂e/week
                </span>
                <span className="text-xs text-[var(--muted)]">
                  range {emissionsData.metro.low}–{emissionsData.metro.high}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
              <p className="text-sm font-semibold text-[var(--ink)]">Car sharing (3 people)</p>
              <p className="text-xs text-[var(--muted)]">
                Saves {emissionsData.carpool.central} kg CO₂e/week compared to solo driving
              </p>
            </div>
          </GlassCard>

          {/* Burning avoided */}
          <GlassCard className="space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">Local emissions</h2>
                <p className="text-xs text-[var(--muted)]">Preventing open burning and biomass smoke</p>
              </div>
              <ConfidenceChip level="medium" />
            </div>
            <p className="text-sm text-[var(--ink)]">
              Not burning 3 kg of wood avoids about <strong>{emissionsData.woodBurn.central} g PM2.5</strong> (range {emissionsData.woodBurn.low}–{emissionsData.woodBurn.high} g) directly at breathing height.
            </p>
          </GlassCard>
        </div>
      )}

      {/* Honest Scale Statement (PRD §7.10 / R-010 requirement) */}
      <GlassCard className="space-y-2 border-l-4" style={{ borderLeftColor: "var(--brand)" }}>
        <p className="text-sm text-[var(--ink)] leading-relaxed">
          <strong>{t("impact.scale")}</strong>
        </p>
        <p className="text-xs text-[var(--muted)]">{t("impact.notMean")}</p>
      </GlassCard>

      {/* Weekly Ledger */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("impact.ledger.title")}</h2>
          <span className="text-xs font-medium text-[var(--brand-strong)]">
            {Object.values(ledgerChecked).filter(Boolean).length} actions active
          </span>
        </div>
        <p className="text-xs text-[var(--muted)]">{t("empty.ledger")}</p>

        {[
          { key: "clean_air_room", label: "Close up and clean the air in the main room" },
          { key: "metro_commute", label: "Take the metro or shared transit 3 days" },
          { key: "no_wood_burn", label: "Keep warm without burning wood or waste" },
          { key: "move_play", label: "Move outdoor activities indoors during peak smog" },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center gap-3 p-2 rounded-[var(--r-control)] hover:bg-[var(--glass-2)] transition-colors cursor-pointer"
          >
            <input
              type="checkbox"
              checked={!!ledgerChecked[item.key]}
              onChange={() => toggleLedger(item.key)}
              className="w-4 h-4 accent-[var(--brand)] rounded"
            />
            <span className="text-sm text-[var(--ink)] font-medium">{item.label}</span>
          </label>
        ))}
      </GlassCard>
    </div>
  );
}
