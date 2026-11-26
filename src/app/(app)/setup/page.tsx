// @req R-001, R-002, R-008, R-009, F1
"use client";

import { useSetupForm, type SetupStep } from "@/features/setup/useSetupForm";
import { PersonalisationCard } from "@/features/setup/PersonalisationCard";
import { AiExtractCard } from "@/features/setup/AiExtractCard";
import { StepPlace } from "@/features/setup/StepPlace";
import { StepHousehold } from "@/features/setup/StepHousehold";
import { StepRooms } from "@/features/setup/StepRooms";
import { StepLifestyle } from "@/features/setup/StepLifestyle";
import { t } from "@/copy/en";

const STEP_TABS: { num: SetupStep; key: string }[] = [
  { num: 1, key: "setup.tab.1" },
  { num: 2, key: "setup.tab.2" },
  { num: 3, key: "setup.tab.3" },
  { num: 4, key: "setup.tab.4" },
];

function SetupStepPanel({ form }: { form: ReturnType<typeof useSetupForm> }) {
  if (form.step === 1) {
    return (
      <StepPlace
        query={form.placeQuery}
        results={form.placeResults}
        searching={form.searchingPlace}
        currentPlace={form.currentPlace}
        onSearch={form.handlePlaceSearch}
        onSelectPlace={(p) => {
          form.setCurrentPlace(p);
          form.setPlaceResults([]);
          form.setPlaceQuery("");
        }}
        onNext={() => form.setStep(2)}
      />
    );
  }
  if (form.step === 2) {
    return (
      <StepHousehold
        members={form.members}
        onAdd={form.addMember}
        onRemove={form.removeMember}
        onUpdate={form.updateMember}
        onBack={() => form.setStep(1)}
        onNext={() => form.setStep(3)}
      />
    );
  }
  if (form.step === 3) {
    return (
      <StepRooms
        rooms={form.rooms}
        onUpdateRoom={form.updateRoomField}
        onBack={() => form.setStep(2)}
        onNext={() => form.setStep(4)}
      />
    );
  }
  return (
    <StepLifestyle
      lifestyle={form.lifestyle}
      onChange={form.setLocalLifestyle}
      onBack={() => form.setStep(3)}
      onFinish={form.handleFinish}
    />
  );
}

/** Household setup wizard composing progress meter, AI extractor, step tabs, and active step form. */
export default function SetupPage() {
  const form = useSetupForm();

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      <div>
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("setup.title")}</h1>
        <p className="text-sm text-[var(--muted)]">{t("setup.subtitle")}</p>
      </div>

      <PersonalisationCard
        label={form.meterLevel.label}
        pct={form.meterLevel.pct}
        textCls={form.meterLevel.textCls}
        fill={form.meterLevel.fill}
      />

      <AiExtractCard
        sentence={form.aiSentence}
        extracting={form.aiExtracting}
        feedback={form.aiFeedback}
        onSentenceChange={form.setAiSentence}
        onExtract={form.handleAiExtract}
      />

      <div
        className="flex border-b border-[var(--glass-border)] pb-2 gap-2 overflow-x-auto"
        role="tablist"
      >
        {STEP_TABS.map((s) => (
          <button
            key={s.num}
            role="tab"
            aria-selected={form.step === s.num}
            onClick={() => form.setStep(s.num)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
              form.step === s.num
                ? "text-[var(--on-brand)] bg-[var(--brand)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            {t(s.key)}
          </button>
        ))}
      </div>

      <SetupStepPanel form={form} />
    </div>
  );
}
