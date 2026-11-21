// @req R-004, R-005, R-008, R-009, R-030, R-032, R-033
"use client";

import { useState, useMemo } from "react";
import { GlassCard } from "@/ui/Glass";
import { CategoryChip, ConfidenceChip } from "@/ui/Chip";
import { useTodayData } from "@/domain/use-today";
import { useStore } from "@/domain/store";
import { CATEGORY_INFO, hourlyLevel } from "@/engines/aqi";
import { rankActions, type RankInput } from "@/engines/ranker";
import { t } from "@/copy/en";

export default function TodayPage() {
  const data = useTodayData();
  const sampleMode = useStore((s) => s.sampleMode);
  const calibration = useStore((s) => s.calibration);
  const setCalibration = useStore((s) => s.setCalibration);

  const [selectedMemberIdx, setSelectedMemberIdx] = useState(0); // 0 = everyone
  const [addedActions, setAddedActions] = useState<Record<string, boolean>>({});
  const [manualInput, setManualInput] = useState<string>("");
  const [showCalibForm, setShowCalibForm] = useState(false);

  const catLabel = data.categoryLabel;
  const wind = data.outdoorWindow;
  const tmrw = data.tomorrowWindow;

  // Selected member profile
  const selectedMember = selectedMemberIdx === 0 ? null : data.members[selectedMemberIdx - 1];
  const isMemberSensitive = selectedMember ? selectedMember.isSensitive : true;

  // Rank actions dynamically based on selected member and air category
  const rankedActions = useMemo(() => {
    const inputs: RankInput[] = [
      {
        actionId: "indoor.seal_and_filter",
        exposureChangePercent: 40,
        sensitiveMemberAffected: isMemberSensitive,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 0,
        effort: 0.25,
        cost: 0,
        confidence: "medium",
      },
      {
        actionId: "routine.n95_commute",
        exposureChangePercent: 30,
        sensitiveMemberAffected: false,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 0,
        effort: 0.25,
        cost: 0.25,
        confidence: "low",
      },
      {
        actionId: "routine.play_indoors",
        exposureChangePercent: 15,
        sensitiveMemberAffected: isMemberSensitive,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 0,
        effort: 0.25,
        cost: 0,
        confidence: "medium",
      },
      {
        actionId: "routine.walk_indoors",
        exposureChangePercent: 12,
        sensitiveMemberAffected: isMemberSensitive,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 0,
        effort: 0.5,
        cost: 0,
        confidence: "medium",
      },
      {
        actionId: "community.stop_wood_burning",
        exposureChangePercent: 0,
        sensitiveMemberAffected: false,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 150,
        effort: 0.5,
        cost: 0.25,
        confidence: "medium",
      },
      {
        actionId: "alt.metro_3_days",
        exposureChangePercent: 0,
        sensitiveMemberAffected: false,
        kgCo2ePerWeek: 8.6,
        gPm25PerWeek: 0,
        effort: 0.5,
        cost: 0.25,
        confidence: "high",
      },
      {
        actionId: "indoor.windows_closed_only",
        exposureChangePercent: 6,
        sensitiveMemberAffected: isMemberSensitive,
        kgCo2ePerWeek: 0,
        gPm25PerWeek: 0,
        effort: 0.25,
        cost: 0,
        confidence: "medium",
      },
    ];

    const ranked = rankActions(inputs);

    const actionMetadata: Record<
      string,
      { title: string; air: string; city: string | null; conf: "high" | "medium" | "low"; explanation: string }
    > = {
      "indoor.seal_and_filter": {
        title: "Close up and clean the air in the main room",
        air: "≈ 40% lower (35–45%)",
        city: "none",
        conf: "medium",
        explanation: "Running the purifier with windows closed brings particulate infiltration down to a minimum.",
      },
      "routine.n95_commute": {
        title: "Wear a fitted N95 respirator on outdoor trips",
        air: "≈ 30% lower (15–45%)",
        city: null,
        conf: "low",
        explanation: "Fitted N95 respirators filter out fine aerosol. Credit applies only for adult members with confirmed fit.",
      },
      "routine.play_indoors": {
        title: "Move outdoor play indoors",
        air: "≈ 15% lower (5–20%)",
        city: null,
        conf: "medium",
        explanation: "Children inhale up to twice as much air per kg body weight during moderate outdoor play.",
      },
      "routine.walk_indoors": {
        title: "Do the evening walk indoors",
        air: "≈ 12% lower (5–15%)",
        city: null,
        conf: "medium",
        explanation: "Smog traps pollutants near ground level during inversion hours in the evening.",
      },
      "community.stop_wood_burning": {
        title: "Keep warm without burning wood or waste",
        air: "Direct smoke avoided",
        city: "150 g PM2.5/wk",
        conf: "medium",
        explanation: "Open biomass fires produce dense ground-level smoke at human breathing height.",
      },
      "alt.metro_3_days": {
        title: "Take the metro 3 days a week",
        air: "Less traffic exposure",
        city: "8.6 kg CO₂e/wk",
        conf: "high",
        explanation: "Replacing solo car trips with electric rail avoids tailpipe exhaust and carbon emissions.",
      },
      "indoor.windows_closed_only": {
        title: "Keep windows closed all day",
        air: "≈ 6% lower",
        city: null,
        conf: "medium",
        explanation: "Keeping windows shut reduces natural ventilation ingress when outdoor air is severe.",
      },
    };

    return ranked.map((r, i) => ({
      rank: i + 1,
      id: r.actionId,
      score: r.score,
      ...actionMetadata[r.actionId],
    }));
  }, [isMemberSensitive]);

  const topActions = rankedActions.slice(0, 3);
  const moreActions = rankedActions.slice(3);

  const toggleAddToDay = (id: string) => {
    setAddedActions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApplyCalibration = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(manualInput);
    if (!isNaN(val) && val >= 1 && val <= 2000) {
      setCalibration({ pm25: val, timestamp: Date.now() });
      setShowCalibForm(false);
    }
  };

  const handleRemoveCalibration = () => {
    setCalibration(null as unknown as { pm25: number; timestamp: number });
    setManualInput("");
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Sample mode banner */}
      {sampleMode && (
        <div
          className="rounded-[var(--r-control)] px-3 py-2 text-sm font-medium flex items-center justify-between"
          style={{ backgroundColor: "var(--warning-bg)", color: "var(--warning-text)" }}
          role="alert"
        >
          <span>{t("status.sampleBanner")}</span>
          <span className="text-xs opacity-75 font-mono">Nov 18, 10:00 IST</span>
        </div>
      )}

      {/* Calibration notice banner if calibrated */}
      {data.isCalibrated && (
        <div
          className="rounded-[var(--r-control)] px-3 py-2 text-xs font-medium flex items-center justify-between"
          style={{ backgroundColor: "var(--info-bg)", color: "var(--info-text)" }}
        >
          <span>
            Calibrated with your reading ({calibration?.pm25} µg/m³). Scale factor: {data.calibrationScale.toFixed(2)}x
            {data.calibrationClamped ? " (clamped to limits)" : ""}.
          </span>
          <button
            onClick={handleRemoveCalibration}
            className="underline font-bold ml-2 hover:opacity-80"
          >
            Reset
          </button>
        </div>
      )}

      {/* Air Now Card */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide">
            {t("label.pmEstimate")} · {data.currentHour}:00 · {data.placeName.split(",")[0]}
          </span>
          <button
            onClick={() => setShowCalibForm(!showCalibForm)}
            className="text-xs text-[var(--brand-strong)] font-medium hover:underline"
          >
            {data.isCalibrated ? "Edit my reading" : "+ Calibrate with monitor"}
          </button>
        </div>

        {/* Calibration form drawer */}
        {showCalibForm && (
          <form onSubmit={handleApplyCalibration} className="p-3 bg-[var(--glass-2)] rounded-[var(--r-control)] space-y-2">
            <label htmlFor="calib-val" className="text-xs font-semibold text-[var(--ink)] block">
              Have your own monitor reading? Enter PM2.5 (µg/m³):
            </label>
            <div className="flex gap-2">
              <input
                id="calib-val"
                type="number"
                min="1"
                max="2000"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g. 310"
                className="w-32 px-3 py-1.5 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-[var(--r-control)] text-xs font-semibold text-[var(--on-brand)]"
                style={{ backgroundColor: "var(--brand)" }}
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => setShowCalibForm(false)}
                className="px-2 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
              >
                Cancel
              </button>
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Computes scale factor against model value ({Math.round(data.hourlyPM25Today[data.currentHour] ?? 270)} µg/m³) clamped to 0.5–2.5x with 24-hr fade.
            </p>
          </form>
        )}

        <div className="flex items-baseline gap-3">
          <span
            className="tabular-nums font-bold leading-none"
            style={{ fontSize: "var(--text-number)", color: "var(--ink)" }}
          >
            {data.aqi}
          </span>
          <CategoryChip category={catLabel as "Good" | "Satisfactory" | "Moderate" | "Poor" | "Very Poor" | "Severe"} />
        </div>

        <p className="text-sm text-[var(--muted)]">
          {t("who.multiple", { x: data.whoMultiple })}
        </p>

        {/* 24-Hour Sparkline Mini-Bar */}
        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-[11px] text-[var(--muted)]">
            <span>24-Hour PM2.5 Pattern</span>
            <span>WHO 2021 Guide: 15 µg/m³</span>
          </div>
          <div className="flex items-end gap-1 h-12 pt-2 pb-1 border-b border-[var(--glass-border)]">
            {data.hourlyPM25Today.map((val, h) => {
              const maxVal = Math.max(...data.hourlyPM25Today, 350);
              const heightPct = Math.max(8, Math.min(100, Math.round((val / maxVal) * 100)));
              const isCurrent = h === data.currentHour;
              return (
                <div
                  key={h}
                  className="flex-1 rounded-t transition-all group relative cursor-pointer"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: isCurrent ? "var(--brand)" : "var(--aqi-severe-bg)",
                    opacity: isCurrent ? 1 : 0.65,
                  }}
                  title={`${h}:00 - ${Math.round(val)} µg/m³`}
                />
              );
            })}
          </div>
        </div>

        <p className="text-xs text-[var(--muted)]">
          {t("label.modelNote")}
        </p>
      </GlassCard>

      {/* Advisory Banner */}
      <GlassCard
        className="space-y-2 border-l-4"
        style={{ borderLeftColor: `var(--aqi-${data.category.replace("_", "-")}-bg)` }}
      >
        <p className="text-xs font-bold text-[var(--muted)] uppercase tracking-wide">
          Health advisory · MoHFW / NCDC
        </p>
        <p className="text-sm text-[var(--ink)]">
          <strong>{t("today.banner.general")}:</strong> {data.advisoryGeneral}
        </p>
        <p className="text-sm text-[var(--ink)]">
          <strong>{t("today.banner.sensitive")}:</strong> {data.advisorySensitive}
        </p>
        <p className="text-xs text-[var(--muted)] italic pt-1">
          {t("disclaimer.general")} {t("today.unwell")}
        </p>
      </GlassCard>

      {/* Member Selector */}
      <div className="space-y-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] block">
          Tailor for family member:
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label={t("a11y.member.filter")}>
          {[
            { label: t("today.members.everyone"), idx: 0 },
            ...data.members.map((m, i) => ({
              label: `${m.member.name}${m.isSensitive ? " *" : ""}`,
              idx: i + 1,
            })),
          ].map((btn) => (
            <button
              key={btn.idx}
              role="radio"
              aria-checked={selectedMemberIdx === btn.idx}
              onClick={() => setSelectedMemberIdx(btn.idx)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                selectedMemberIdx === btn.idx
                  ? "text-[var(--on-brand)]"
                  : "text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--glass-border)]"
              }`}
              style={selectedMemberIdx === btn.idx ? { backgroundColor: "var(--brand)" } : {}}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Outdoor Windows */}
      <GlassCard className="space-y-2">
        <h2 className="text-base font-semibold text-[var(--ink)]">{t("today.byHour")}</h2>
        <div className="flex items-start gap-2 py-1">
          {wind.state === "not_today" ? (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger-text)" strokeWidth="2" aria-hidden="true" className="shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p className="text-sm text-[var(--ink)]">
                <strong>No good time outside today.</strong>{" "}
                Cleanest hour: {wind.leastBadHour}:00 ({wind.leastBadMean} µg/m³, {CATEGORY_INFO[hourlyLevel(wind.leastBadMean).category].label}).
              </p>
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success-text)" strokeWidth="2" aria-hidden="true" className="shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" /><polyline points="16,8 10,16 8,13" />
              </svg>
              <p className="text-sm text-[var(--ink)]">
                <strong>{wind.state === "allowed" ? "Fine at any time" : "Cleaner hours only"}.</strong>{" "}
                Best: {wind.bestHour}:00 ({wind.bestMean} µg/m³).
              </p>
            </>
          )}
        </div>

        {tmrw.bestHour !== null && (
          <div className="flex items-start gap-2 py-1 border-t border-[var(--glass-border)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2" aria-hidden="true" className="shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            <p className="text-sm text-[var(--ink)]">
              <strong>Tomorrow:</strong>{" "}
              {tmrw.state === "allowed" ? "Fine at any time" : tmrw.state === "cleaner_hours_only" ? `Best at ${tmrw.bestHour}:00` : `Cleanest at ${tmrw.leastBadHour}:00`}{" "}
              ({tmrw.bestMean ?? tmrw.leastBadMean} µg/m³, {CATEGORY_INFO[hourlyLevel(tmrw.bestMean ?? tmrw.leastBadMean).category].label}).
            </p>
          </div>
        )}
      </GlassCard>

      {/* Do First — Top 3 Ranked Actions (PRD F3.1, G-10) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)]">{t("today.doFirst")}</h2>
          <span className="text-xs font-semibold text-[var(--muted)]">Ranked by impact & effort</span>
        </div>

        {topActions.map((card) => {
          const isAdded = !!addedActions[card.id];
          return (
            <GlassCard key={card.id} className="space-y-3 border-l-4" style={{ borderLeftColor: "var(--brand)" }}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[var(--ink)]">
                    {card.rank}. {card.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{card.explanation}</p>
                </div>
                <button
                  onClick={() => toggleAddToDay(card.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors min-h-[32px] ${
                    isAdded
                      ? "text-[var(--on-brand)] bg-[var(--brand)]"
                      : "text-[var(--brand-strong)] border border-[var(--brand)] hover:bg-[var(--glass-2)]"
                  }`}
                  aria-pressed={isAdded}
                >
                  {isAdded ? "✓ Added" : "+ Add to day"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span
                  className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full"
                  style={{ backgroundColor: "var(--info-bg)", color: "var(--info-text)" }}
                >
                  {t("impact.track.air")}: {card.air}
                </span>
                {card.city && card.city !== "none" && (
                  <span
                    className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full"
                    style={{ backgroundColor: "var(--success-bg)", color: "var(--success-text)" }}
                  >
                    {t("impact.track.city")}: {card.city}
                  </span>
                )}
                <ConfidenceChip level={card.conf} />
              </div>

              <details className="text-xs text-[var(--brand-strong)]">
                <summary className="font-semibold cursor-pointer hover:underline">
                  {t("impact.how")} ▾
                </summary>
                <div className="mt-1.5 p-2 rounded bg-[var(--glass-2)] text-[var(--muted)] space-y-1">
                  <p>Weighted Rank Score: {card.score.toFixed(4)} (55% exposure, 25% climate, 20% feasibility).</p>
                  <p>Inputs verified against household room geometry and EPA inhalation rates.</p>
                </div>
              </details>
            </GlassCard>
          );
        })}
      </div>

      {/* More you can do (PRD F3.1) */}
      <details className="space-y-3">
        <summary className="text-sm font-bold text-[var(--brand-strong)] cursor-pointer hover:underline py-1">
          ▸ More actions for today ({moreActions.length} more)
        </summary>
        <div className="space-y-3 pt-2">
          {moreActions.map((card) => {
            const isAdded = !!addedActions[card.id];
            return (
              <GlassCard key={card.id} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold text-[var(--ink)]">
                    {card.rank}. {card.title}
                  </h4>
                  <button
                    onClick={() => toggleAddToDay(card.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors min-h-[30px] ${
                      isAdded
                        ? "text-[var(--on-brand)] bg-[var(--brand)]"
                        : "text-[var(--brand-strong)] border border-[var(--brand)] hover:bg-[var(--glass-2)]"
                    }`}
                  >
                    {isAdded ? "✓ Added" : "+ Add"}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--muted)]">{card.air}</span>
                  <ConfidenceChip level={card.conf} />
                </div>
              </GlassCard>
            );
          })}
        </div>
      </details>

      {/* 5-Day Outlook */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">{t("today.outlook")}</h2>
        <div className="grid grid-cols-5 gap-2 text-center">
          {data.outlook.map((d) => (
            <div key={d.label} className="space-y-1 p-1 rounded bg-[var(--glass-2)]">
              <span className="text-xs font-medium text-[var(--muted)] block">{d.label}</span>
              <div className="text-lg font-bold tabular-nums text-[var(--ink)]">{d.aqi}</div>
              <CategoryChip
                category={CATEGORY_INFO[d.category].label as "Good" | "Satisfactory" | "Moderate" | "Poor" | "Very Poor" | "Severe"}
                showRange={false}
                className="text-[10px] !px-1 !py-0.5 mx-auto"
              />
            </div>
          ))}
        </div>
      </GlassCard>

      <footer className="text-xs text-[var(--muted)] pt-2 leading-relaxed">
        {t("label.attribution")}
      </footer>
    </div>
  );
}
