import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

const DATA_SOURCES = [
  {
    title: "Air Quality Data",
    desc: "Open-Meteo.com, based on Copernicus Atmosphere Monitoring Service (CAMS) ENSEMBLE data (CC BY 4.0).",
  },
  {
    title: "National Health Advisory",
    desc: "India MoHFW & National Centre for Disease Control (NCDC) guidelines for health precautions.",
  },
  {
    title: "Human Inhalation Rates",
    desc: "U.S. EPA Exposure Factors Handbook (2011), mapped across 10 age bands and 5 activity levels.",
  },
  {
    title: "Purifier Sizing Standards",
    desc: "AHAM AC-1 (2026) standards for clean air delivery rate (CADR) and recommended 4.8 eACH.",
  },
  {
    title: "Emissions Factors",
    desc: "TERI (Delhi), Pandey et al. (2017), Christian et al. (2010), and CEA CO₂ Baseline Database v20.",
  },
  {
    title: "Local Privacy Architecture",
    desc: "100% client-side persistence in localStorage. No accounts, cookies, tracking, or remote database.",
  },
];

/** Render attribution cards for data sources, air-quality feeds, and empirical modeling standards. */
export function DataSourcesCard() {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-sm font-bold text-[var(--ink)]">{t("about.sources.title")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[var(--muted)]">
        {DATA_SOURCES.map((src) => (
          <div key={src.title} className="p-2.5 rounded bg-[var(--glass-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">{src.title}</span>
            <p>{src.desc}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
