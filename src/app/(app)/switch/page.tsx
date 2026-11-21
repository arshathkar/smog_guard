// @req R-007
"use client";

import { useMemo } from "react";
import { GlassCard } from "@/ui/Glass";
import { ConfidenceChip } from "@/ui/Chip";
import { transportSaving, carpoolSaving, burningSaving, electricityCO2 } from "@/engines/emissions";
import { t } from "@/copy/en";

import { useStore } from "@/domain/store";

function useSwitchData() {
  const lifestyle = useStore((s) => s.lifestyle);

  return useMemo(() => {
    // Commute from lifestyle, default to 150 km/week
    const kmOneWay = lifestyle.commute?.km ?? 15;
    const days = lifestyle.commute?.daysPerWeek ?? 5;
    const kmPerWeek = kmOneWay * 2 * days || 150;
    const commuteMode = lifestyle.commute?.mode && lifestyle.commute.mode !== "none" ? lifestyle.commute.mode : "car";

    const metroSaving = transportSaving(commuteMode, "metro", kmPerWeek);
    const busSaving = transportSaving(commuteMode, "bus", kmPerWeek);
    const carpool2 = carpoolSaving(kmPerWeek, 1, 2);
    const carpool3 = carpoolSaving(kmPerWeek, 1, 3);

    // Burning
    const woodBurn = burningSaving("wood", 3);    // 3 kg of wood
    const leavesBurn = burningSaving("leaves", 5); // 5 kg of leaves
    const wasteBurn = burningSaving("waste", 2);   // 2 kg of waste

    // Heater electricity
    const heater = electricityCO2(1500, 4); // 1500W for 4 hours

    return {
      kmPerWeek,
      metro: metroSaving,
      bus: busSaving,
      carpool2,
      carpool3,
      wood: woodBurn,
      leaves: leavesBurn,
      waste: wasteBurn,
      heater,
    };
  }, [lifestyle]);
}

export default function SwitchPage() {
  const data = useSwitchData();

  return (
    <div className="space-y-4">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("switch.title")}</h1>

      {/* Transport */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">Transport</h2>
        <p className="text-xs text-[var(--muted)]">
          Your commute: car (petrol), {data.kmPerWeek} km a week
        </p>

        {[
          { label: "Take the metro 3 days a week", saving: data.metro, conf: "high" as const },
          { label: "Take a CNG bus", saving: data.bus, conf: "high" as const },
        ].map((row) => (
          <div key={row.label} className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
            <p className="text-sm font-medium text-[var(--ink)]">{row.label}</p>
            <p className="text-sm text-[var(--muted)]">
              Saves about {row.saving.central} kg CO₂e a week (range {row.saving.low} to {row.saving.high})
            </p>
            <ConfidenceChip level={row.conf} />
          </div>
        ))}

        <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
          <p className="text-sm font-medium text-[var(--ink)]">Share the ride</p>
          <p className="text-sm text-[var(--muted)]">
            With 2 people: saves {data.carpool2.central} kg CO₂e a week
          </p>
          <p className="text-sm text-[var(--muted)]">
            With 3 people: saves {data.carpool3.central} kg CO₂e a week
          </p>
          <ConfidenceChip level="high" />
        </div>

        <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
          <p className="text-sm font-medium text-[var(--ink)]">Walk or cycle short trips</p>
          <p className="text-sm text-[var(--warning-text)]">
            {t("switch.active.gate")}
          </p>
        </div>
      </GlassCard>

      {/* Burning */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">Burning</h2>

        {[
          { what: "wood", kg: 3, data: data.wood },
          { what: "leaves", kg: 5, data: data.leaves },
          { what: "mixed waste", kg: 2, data: data.waste },
        ].map((row) => (
          <div key={row.what} className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
            <p className="text-sm font-medium text-[var(--ink)]">Do not burn {row.what}</p>
            <p className="text-sm text-[var(--muted)]">
              {row.kg} kg releases about {row.data.central} g of fine dust (range {row.data.low} to {row.data.high}, {row.data.confidence} confidence)
            </p>
            <ConfidenceChip level={row.data.confidence} />
          </div>
        ))}

        <p className="text-xs text-[var(--muted)]">
          {t("switch.burn.alternatives")}
        </p>
      </GlassCard>

      {/* Cooking & Heating */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">Cooking and heating</h2>

        <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
          <p className="text-sm font-medium text-[var(--ink)]">Cook with LPG, piped gas or induction</p>
          <p className="text-sm text-[var(--muted)]">
            Avoids burning wood indoors. Burning 3 kg of wood releases about {data.wood.central} g of fine dust.
          </p>
          <ConfidenceChip level="medium" />
        </div>

        <div className="p-3 rounded-[var(--r-control)] space-y-1" style={{ backgroundColor: "var(--glass-2)" }}>
          <p className="text-sm font-medium text-[var(--ink)]">Keep warm without burning wood, coal or dung</p>
          <p className="text-sm text-[var(--muted)]">
            An electric heater of 1,500 W for 4 hours is about {data.heater.kgCO2e} kg CO₂e.
          </p>
          <ConfidenceChip level="medium" />
        </div>
      </GlassCard>

      <footer className="text-xs text-[var(--muted)] pt-2">
        {t("switch.estimate")}
      </footer>
    </div>
  );
}
