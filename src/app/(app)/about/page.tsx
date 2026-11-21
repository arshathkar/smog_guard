// @req R-016, R-017, R-023, §10.2
"use client";

import Link from "next/link";
import { GlassCard } from "@/ui/Glass";

const ALIGNMENT_MATRIX = [
  {
    phrase: "GenAI-powered assistant",
    feature: "Ask assistant, Describe my home, and plan narration",
    link: "/setup",
    where: "Ask Dock, Setup, Today",
  },
  {
    phrase: "Helps families",
    feature: "Household model with age bands and sensitivity flags",
    link: "/setup",
    where: "Setup, Today (member filter)",
  },
  {
    phrase: "And communities",
    feature: "Community mode: plans by band, notices, room sizing, aggregated burning",
    link: "/community",
    where: "Community tab",
  },
  {
    phrase: "Navigate severe winter smog",
    feature: "NAQI category, 24-hr rolling mean, WHO multiple, sample severe-smog day",
    link: "/today",
    where: "Today tab",
  },
  {
    phrase: "Low-emission daily routines",
    feature: "Ranked actions (Do first) and outdoor time windows",
    link: "/today",
    where: "Today: Do first & Day by hour",
  },
  {
    phrase: "Indoor air quality hacks",
    feature: "Room purifier sizing (eACH), indoor mass balance scenarios, airing advisor",
    link: "/home",
    where: "Home tab",
  },
  {
    phrase: "Sustainable alternatives",
    feature: "Transport shifts, ride-sharing, cleaner heating, anti-burning savings",
    link: "/switch",
    where: "Switch tab",
  },
  {
    phrase: "Tailored to their location",
    feature: "Open-Meteo CAMS forecast by coordinates and Place picker",
    link: "/today",
    where: "TopBar, Setup",
  },
  {
    phrase: "And lifestyle",
    feature: "Customized by commute, heating, cooking fuel, and schedule flexibility",
    link: "/setup",
    where: "Setup, Switch",
  },
  {
    phrase: "Clearly explaining direct impact",
    feature: "Two-track impact: Your air (inhaled dose) vs City's air (emissions avoided)",
    link: "/impact",
    where: "Impact tab, 'How we calculated'",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">About SmogGuard</h1>
        <Link href="/today" className="text-xs font-semibold text-[var(--brand-strong)] hover:underline">
          ← Back to Today
        </Link>
      </div>

      <GlassCard className="space-y-3">
        <p className="text-base text-[var(--ink)] leading-relaxed font-medium">
          SmogGuard is an AI-powered assistant designed for families and communities in India
          navigating hazardous winter smog and urban air pollution.
        </p>
        <p className="text-sm text-[var(--muted)]">
          It bridges the gap between raw air quality indexes and practical, everyday household decisions:
          when to step outside, how to size a purifier, what room to seal, and how to reduce personal and collective emissions.
        </p>
      </GlassCard>

      {/* Problem Statement Alignment Matrix (PRD §10.2 / R-017) */}
      <GlassCard className="space-y-3">
        <div className="border-b border-[var(--glass-border)] pb-2">
          <h2 className="text-base font-bold text-[var(--ink)]">
            Problem Statement Alignment Matrix (§10.2)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Traceability mapping from the hackathon challenge prompt to implemented features.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--glass-border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Challenge Brief Phrase</th>
                <th className="py-2 pr-3 font-semibold">Implemented Feature</th>
                <th className="py-2 font-semibold">Where to see it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border)]">
              {ALIGNMENT_MATRIX.map((row) => (
                <tr key={row.phrase} className="hover:bg-[var(--glass-2)] transition-colors">
                  <td className="py-2.5 pr-3 font-bold text-[var(--ink)] whitespace-nowrap">
                    &ldquo;{row.phrase}&rdquo;
                  </td>
                  <td className="py-2.5 pr-3 text-[var(--muted)] leading-relaxed">
                    {row.feature}
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <Link
                      href={row.link}
                      className="text-[var(--brand-strong)] font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <span>{row.where}</span>
                      <span>→</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Limits & Honesty */}
      <GlassCard className="space-y-2 border-l-4" style={{ borderLeftColor: "var(--brand)" }}>
        <h2 className="text-sm font-bold text-[var(--ink)]">Important Limits & Scientific Honesty</h2>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          <strong>One home cannot clean a city&apos;s air.</strong> What an individual household changes is what it breathes inside its own rooms and, with neighbours, what is emitted locally.
        </p>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          Air quality figures are model-based estimates derived from satellite and atmospheric reanalysis. You can calibrate any estimate with your own home monitor on the Today tab. SmogGuard provides general lifestyle guidance, not medical diagnosis or treatment.
        </p>
      </GlassCard>

      {/* Verified Data Sources */}
      <GlassCard className="space-y-3">
        <h2 className="text-sm font-bold text-[var(--ink)]">Data Sources & Standards (Appendix C)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[var(--muted)]">
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Air Quality Data</span>
            <p>Open-Meteo.com, based on Copernicus Atmosphere Monitoring Service (CAMS) ENSEMBLE data (CC BY 4.0).</p>
          </div>
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">National Health Advisory</span>
            <p>India MoHFW & National Centre for Disease Control (NCDC) guidelines for health precautions.</p>
          </div>
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Human Inhalation Rates</span>
            <p>U.S. EPA Exposure Factors Handbook (2011), mapped across 10 age bands and 5 activity levels.</p>
          </div>
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Purifier Sizing Standards</span>
            <p>AHAM AC-1 (2026) standards for clean air delivery rate (CADR) and recommended 4.8 eACH.</p>
          </div>
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Emissions Factors</span>
            <p>TERI (Delhi), Pandey et al. (2017), Christian et al. (2010), and CEA CO₂ Baseline Database v20.</p>
          </div>
          <div className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Local Privacy Architecture</span>
            <p>100% client-side persistence in localStorage. No accounts, cookies, tracking, or remote database.</p>
          </div>
        </div>
      </GlassCard>

      <footer className="text-xs text-[var(--muted)] pt-2 leading-relaxed">
        Air quality data from Open-Meteo.com, based on CAMS ENSEMBLE data (CC BY 4.0).
        Health advisory text derived from MoHFW/NCDC advisory.
      </footer>
    </div>
  );
}
