import Link from "next/link";
import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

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

/** Render the specification alignment matrix linking user promises to app routes. */
export function AlignmentMatrixCard() {
  return (
    <GlassCard className="space-y-3">
      <div className="border-b border-[var(--glass-border)] pb-2">
        <h2 className="text-base font-bold text-[var(--ink)]">{t("about.matrix.title")}</h2>
        <p className="text-xs text-[var(--muted)]">{t("about.matrix.desc")}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--glass-border)] text-[var(--muted)]">
              <th className="py-2 pr-3 font-semibold">{t("about.matrix.col1")}</th>
              <th className="py-2 pr-3 font-semibold">{t("about.matrix.col2")}</th>
              <th className="py-2 font-semibold">{t("about.matrix.col3")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--glass-border)]">
            {ALIGNMENT_MATRIX.map((row) => (
              <tr key={row.phrase} className="hover:bg-[var(--glass-2)] transition-colors">
                <td className="py-2.5 pr-3 font-bold text-[var(--ink)] whitespace-nowrap">
                  &ldquo;{row.phrase}&rdquo;
                </td>
                <td className="py-2.5 pr-3 text-[var(--muted)] leading-relaxed">{row.feature}</td>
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
  );
}
