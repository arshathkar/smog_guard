// @req R-007
"use client";

import { useSwitchData } from "@/features/switch/useSwitchData";
import { TransportCard } from "@/features/switch/TransportCard";
import { BurningCard } from "@/features/switch/BurningCard";
import { CookingHeatingCard } from "@/features/switch/CookingHeatingCard";
import { t } from "@/copy/en";

export default function SwitchPage() {
  const data = useSwitchData();

  return (
    <div className="space-y-4">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("switch.title")}</h1>

      <TransportCard
        commuteMode={data.commuteMode}
        kmPerWeek={data.kmPerWeek}
        metro={data.metro}
        bus={data.bus}
        carpool2={data.carpool2}
        carpool3={data.carpool3}
      />

      <BurningCard wood={data.wood} leaves={data.leaves} waste={data.waste} />

      <CookingHeatingCard wood={data.wood} heaterKgCo2e={data.heater.kgCO2e} />

      <footer className="text-xs text-[var(--muted)] pt-2">{t("switch.estimate")}</footer>
    </div>
  );
}
