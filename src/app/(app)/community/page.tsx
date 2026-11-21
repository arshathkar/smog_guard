// @req R-003, R-038, R-039, F7
"use client";

import { useMemo, useState } from "react";
import { GlassCard } from "@/ui/Glass";
import { CategoryChip, ConfidenceChip } from "@/ui/Chip";
import { SAMPLE_PM25, SAMPLE_PM10 } from "@/data/sample-day";
import { computeAqi, CATEGORY_INFO } from "@/engines/aqi";
import { schoolDecision, SCHOOL_ACTIVITIES, COMMUTE_GUIDANCE, getAdviceLevel } from "@/engines/advice";
import { communityBurning } from "@/engines/emissions";
import { unitsNeeded } from "@/engines/purifier";
import { t } from "@/copy/en";

const DECISION_STYLES = {
  go_ahead: { bg: "var(--success-bg)", text: "var(--success-text)", label: "Go ahead" },
  cut_back: { bg: "var(--warning-bg)", text: "var(--warning-text)", label: "Cut back" },
  indoors: { bg: "var(--danger-bg)", text: "var(--danger-text)", label: "Indoors" },
};

export default function CommunityPage() {
  const [communityType, setCommunityType] = useState<"housing" | "school" | "workplace">("housing");
  const [households, setHouseholds] = useState(50);
  const [burnMaterial, setBurnMaterial] = useState<"wood" | "leaves" | "waste">("wood");

  // Notice drafting state
  const [noticeDrafting, setNoticeDrafting] = useState(false);
  const [notice, setNotice] = useState<{ title: string; body: string; whatsapp: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const data = useMemo(() => {
    const mean25 = SAMPLE_PM25.today.reduce((a, b) => a + b, 0) / 24;
    const mean10 = SAMPLE_PM10.today.reduce((a, b) => a + b, 0) / 24;
    const aqi = computeAqi(mean25, mean10);
    const level = getAdviceLevel(aqi.category, true);

    // School activities
    const schoolRows = SCHOOL_ACTIVITIES.map((sa) => ({
      activity: sa.activity,
      decision: schoolDecision(sa.activityClass, level),
    }));

    // Dynamic community burning
    const kgPerUnit = burnMaterial === "wood" ? 3 : burnMaterial === "leaves" ? 5 : 2;
    const burning = communityBurning(burnMaterial, kgPerUnit, households, 7);

    // Clean-air room: 100 m³ room, 240 CADR purifier, target 4.8 eACH
    const roomPlan = unitsNeeded(4.8, 240, 100);

    return { aqi, schoolRows, burning, roomPlan, kgPerUnit };
  }, [households, burnMaterial]);

  const catLabel = CATEGORY_INFO[data.aqi.category].label;

  const handleDraftNotice = async () => {
    setNoticeDrafting(true);
    try {
      const planItems = [
        "No night fires: provide warmth another way",
        "Keep windows closed except for brief afternoon airing (12:00–16:00)",
        "Shift morning exercise and walks indoors",
        "Open the designated community clean-air room",
        "Provide N95 respirators for security guards and maintenance staff",
      ];

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "community_notice@v1",
          facts: {
            community_type: communityType,
            date: "Today",
            cat: catLabel,
            aqi: data.aqi.index,
            source_label: "CPCB NAQI scale",
            plans: planItems,
          },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.output?.title && json.output?.body) {
          setNotice(json.output);
        } else {
          // Fallback notice
          setNotice({
            title: `Air Quality Advisory Notice — ${communityType.toUpperCase()}`,
            body: `Date: Today\nAir Quality: ${catLabel} (AQI ${data.aqi.index})\n\nRequested Community Actions:\n${planItems.map((p) => `• ${p}`).join("\n")}\n\nGeneral guidance; not medical advice.`,
            whatsapp: `⚠️ Smog Notice: Air is ${catLabel} (${data.aqi.index}). Please avoid open burning, keep windows closed, and use the clean-air room. Stay safe!`,
          });
        }
      }
    } catch {
      setNotice({
        title: `Air Quality Advisory — ${communityType.toUpperCase()}`,
        body: `Date: Today\nAir today: ${catLabel} (AQI ${data.aqi.index})\n\nPlease follow community precautions: keep windows shut and cancel open burning.`,
        whatsapp: `⚠️ Air Alert: Air is ${catLabel} (AQI ${data.aqi.index}). Follow indoor precautions today.`,
      });
    } finally {
      setNoticeDrafting(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-12">
      <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("community.title")}</h1>

      {/* Type selector */}
      <div className="flex gap-2" role="tablist" aria-label="Community Type">
        {([
          ["housing", t("community.type.housing_society")],
          ["school", t("community.type.school")],
          ["workplace", t("community.type.workplace")],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={communityType === key}
            onClick={() => setCommunityType(key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold min-h-[36px] transition-colors ${
              communityType === key
                ? "text-[var(--on-brand)] bg-[var(--brand)]"
                : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Action Plan */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[var(--ink)]">
              {t("community.plan.title", { cat: catLabel })}
            </h2>
            <CategoryChip category={catLabel as "Good" | "Satisfactory" | "Moderate" | "Poor" | "Very Poor" | "Severe"} />
          </div>
          <ConfidenceChip level="high" />
        </div>

        {[
          { action: "No night fires: provide electric heaters for guards and staff", owner: t("community.owner.committee") },
          { action: "Indoor assembly and physical education only", owner: t("community.owner.school") },
          { action: "Cancel morning and late-evening outdoor group walks", owner: t("community.owner.residents") },
          { action: "Keep windows closed except for brief afternoon airing (12:00–16:00)", owner: t("community.owner.residents") },
          { action: "Open the clean-air community room", owner: t("community.owner.committee") },
          { action: "Provide fitted N95 respirators for outdoor maintenance staff", owner: t("community.owner.committee") },
          { action: "Send automated smog advisory notice to residents", owner: t("community.owner.committee") },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-2.5 py-1">
            <span className="text-xs font-bold text-[var(--brand-strong)] w-5 shrink-0 pt-0.5">{i + 1}.</span>
            <div>
              <p className="text-sm text-[var(--ink)] font-medium">{item.action}</p>
              <span className="text-xs text-[var(--muted)]">{item.owner}</span>
            </div>
          </div>
        ))}
      </GlassCard>

      {/* School Activities Matrix */}
      {communityType === "school" && (
        <GlassCard className="space-y-3">
          <h2 className="text-base font-bold text-[var(--ink)]">{t("community.school.title")}</h2>
          <div className="divide-y divide-[var(--glass-border)]">
            {data.schoolRows.map((row) => {
              const style = DECISION_STYLES[row.decision];
              return (
                <div key={row.activity} className="flex items-center justify-between py-2">
                  <span className="text-sm text-[var(--ink)] font-medium">{row.activity}</span>
                  <span
                    className="px-2.5 py-0.5 text-xs font-semibold rounded-full"
                    style={{ backgroundColor: style.bg, color: style.text }}
                  >
                    {style.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--muted)] pt-1">
            Student commute guidance: {COMMUTE_GUIDANCE[data.aqi.category]}
          </p>
        </GlassCard>
      )}

      {/* Clean-air room planner */}
      <GlassCard className="space-y-2">
        <h2 className="text-base font-bold text-[var(--ink)]">{t("community.room.title")}</h2>
        <p className="text-sm text-[var(--ink)]">
          {t("community.room.result", { each: "4.8", n: data.roomPlan.units, cadr: 240 })}
        </p>
        <p className="text-xs text-[var(--muted)]">
          Target: 4.8 air changes per hour for smoke mitigation. Achieved: {data.roomPlan.eACH} eACH.
        </p>
      </GlassCard>

      {/* Community burning aggregate (PRD §7.12, G-9) */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--ink)]">Collective Impact Calculator (G-9)</h2>
          <ConfidenceChip level="medium" />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-[var(--muted)] block mb-1">Households participating: {households}</label>
            <input
              type="range"
              min="5"
              max="200"
              step="5"
              value={households}
              onChange={(e) => setHouseholds(parseInt(e.target.value, 10))}
              className="w-full accent-[var(--brand)]"
            />
          </div>
          <div>
            <label className="text-[var(--muted)] block mb-1">Avoided Burning Material</label>
            <select
              value={burnMaterial}
              onChange={(e) => setBurnMaterial(e.target.value as "wood" | "leaves" | "waste")}
              className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] capitalize"
            >
              <option value="wood">Wood (3 kg/day)</option>
              <option value="leaves">Dry leaves (5 kg/day)</option>
              <option value="waste">Municipal waste (2 kg/day)</option>
            </select>
          </div>
        </div>

        <div className="p-3 rounded bg-[var(--glass-2)] space-y-1">
          <p className="text-sm font-semibold text-[var(--ink)]">
            If {households} households stop burning {burnMaterial} for 7 days:
          </p>
          <p className="text-sm text-[var(--success-text)] font-bold">
            Avoids {data.burning.central.toLocaleString()} g PM2.5 directly at breathing level
          </p>
          <p className="text-xs text-[var(--muted)]">
            Range: {data.burning.low.toLocaleString()} to {data.burning.high.toLocaleString()} g PM2.5 (95% CI)
          </p>
        </div>
      </GlassCard>

      {/* Notice Generator (PRD F7.3) */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--ink)]">Community Notice Generator</h2>
          <span className="text-xs text-[var(--muted)]">Printable & WhatsApp ready</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleDraftNotice}
            disabled={noticeDrafting}
            className="px-4 py-2 rounded-full text-xs font-semibold text-[var(--on-brand)] disabled:opacity-50 min-h-[36px]"
            style={{ backgroundColor: "var(--brand)" }}
          >
            {noticeDrafting ? "Drafting Notice..." : t("community.notice.draft")}
          </button>
          {notice && (
            <>
              <button
                onClick={() => handleCopy(notice.body, "notice")}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px]"
              >
                {copiedKey === "notice" ? "✓ Copied!" : t("community.notice.copy")}
              </button>
              <button
                onClick={() => handleCopy(notice.whatsapp, "wa")}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] min-h-[36px]"
              >
                {copiedKey === "wa" ? "✓ Copied!" : "Copy WhatsApp"}
              </button>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px]"
              >
                {t("community.notice.print")}
              </button>
            </>
          )}
        </div>

        {notice && (
          <div className="p-4 rounded-[var(--r-control)] bg-[var(--surface)] border border-[var(--glass-border)] space-y-2 mt-2">
            <h3 className="font-bold text-sm text-[var(--ink)]">{notice.title}</h3>
            <pre className="text-xs text-[var(--ink)] font-sans whitespace-pre-wrap leading-relaxed">
              {notice.body}
            </pre>
            <div className="pt-2 border-t border-[var(--glass-border)]">
              <span className="text-[11px] font-semibold text-[var(--brand-strong)] block mb-1">
                WhatsApp Summary:
              </span>
              <p className="text-xs text-[var(--muted)] italic bg-[var(--glass-2)] p-2 rounded">
                {notice.whatsapp}
              </p>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
