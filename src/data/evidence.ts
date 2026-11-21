// @req R-005, R-040
// Evidence cards — Appendix B

export type EvidenceCard = {
  id: string;
  title: string;
  claim: string;
  source: string;
  url: string;
  status: "verified" | "secondary" | "seed";
  checkedOn: string;
  tags: string[];
  bands: string[];
};

const evidenceCards: readonly EvidenceCard[] = [
  // ── B-01 to B-08: Source S-01, verified, checkedOn 2026-11-20 ──

  {
    id: "B-01",
    title: "Health advice by AQI category",
    claim:
      "Official health advice is mapped to each AQI category, covering guidance for the general population and sensitive groups with specific precautions.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["advice", "category", "matrix", "general", "sensitive", "precautions"],
    bands: [],
  },
  {
    id: "B-02",
    title: "Who counts as sensitive",
    claim:
      "Sensitive groups include older people, children under 5, pregnant women, people with asthma or breathing or heart conditions, biomass workers, and outdoor workers.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: [
      "sensitive",
      "children",
      "elderly",
      "pregnancy",
      "asthma",
      "heart",
      "workers",
      "outdoor",
    ],
    bands: [],
  },
  {
    id: "B-03",
    title: "Windows and airing",
    claim:
      "Keep windows and doors closed during morning and evening on Poor or worse days. Air the home only between 12:00 and 16:00 if necessary.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["windows", "ventilation", "airing", "doors", "afternoon", "closed"],
    bands: ["poor", "very_poor", "severe"],
  },
  {
    id: "B-04",
    title: "Burning at home",
    claim:
      "Avoid burning wood, coal, dung, kerosene, incense, and mosquito coils indoors. Use gas or electricity instead.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: [
      "burning",
      "wood",
      "coal",
      "dung",
      "incense",
      "mosquito coil",
      "cooking",
      "heating",
      "lpg",
      "electricity",
    ],
    bands: [],
  },
  {
    id: "B-05",
    title: "Masks",
    claim:
      "N95 or N99 respirators help reduce exposure if properly fitted. Paper masks, cloth masks, and scarves are not effective against fine particles.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["mask", "n95", "n99", "respirator", "cloth", "scarf"],
    bands: [],
  },
  {
    id: "B-06",
    title: "Air purifiers",
    claim:
      "Follow the manufacturer's guidance when using air purifiers, replace filters on schedule, and avoid ozone-generating devices.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["purifier", "filter", "ozone", "maintenance"],
    bands: [],
  },
  {
    id: "B-07",
    title: "Timing of outdoor activity",
    claim:
      "Avoid outdoor exercise during morning and late evening hours on Poor or worse days.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["exercise", "walk", "run", "morning", "evening", "timing", "schedule"],
    bands: ["poor", "very_poor", "severe"],
  },
  {
    id: "B-08",
    title: "Symptoms and doctors",
    claim:
      "See a doctor if you experience breathlessness, giddiness, persistent cough, chest pain, or red/irritated eyes.",
    source: "S-01",
    url: "https://airquality.cpcb.gov.in",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["symptoms", "doctor", "breathless", "cough", "chest", "eyes"],
    bands: [],
  },

  // ── B-09 to B-23: Mixed sources ──

  {
    id: "B-09",
    title: "India's air quality categories",
    claim:
      "India uses a National Air Quality Index (NAQI) defined by CPCB with six categories from Good to Severe, based on breakpoints for PM2.5, PM10, and other pollutants.",
    source: "S-02",
    url: "https://cpcb.nic.in",
    status: "secondary",
    checkedOn: "2026-11-18",
    tags: ["aqi", "naqi", "cpcb", "category", "index", "pm2.5", "pm10"],
    bands: [],
  },
  {
    id: "B-10",
    title: "WHO guideline values",
    claim:
      "The WHO recommends a 24-hour mean PM2.5 guideline value of 15 µg/m³.",
    source: "S-03",
    url: "https://www.who.int/publications/i/item/9789240034228",
    status: "secondary",
    checkedOn: "2026-11-18",
    tags: ["who", "guideline", "limit", "pm2.5", "pm10", "multiple"],
    bands: [],
  },
  {
    id: "B-11",
    title: "Sizing a purifier",
    claim:
      "An effective air-change rate (eACH) of 4.8 is recommended for general use, and 7.5 for environments with smoke.",
    source: "S-04",
    url: "https://www.epa.gov/indoor-air-quality-iaq/air-cleaners-and-air-filters-home",
    status: "verified",
    checkedOn: "2026-11-20",
    tags: ["purifier", "cadr", "room size", "air changes", "eACH", "smoke"],
    bands: [],
  },
  {
    id: "B-12",
    title: "Why closing windows helps",
    claim:
      "Mean air infiltration rate is approximately 0.55 ACH with windows closed; opening windows increases the rate 2–4×.",
    source: "S-05",
    url: "https://doi.org/10.1016/j.buildenv.2020.106749",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["infiltration", "windows", "indoor", "air exchange", "leakage", "home"],
    bands: [],
  },
  {
    id: "B-13",
    title: "How much air we breathe",
    claim:
      "Inhalation rates depend on age and physical activity level, affecting total pollutant dose.",
    source: "S-06",
    url: "https://www.epa.gov/expobox/exposure-factors-handbook-chapter-6",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["inhalation", "breathing", "children", "exercise", "dose", "activity"],
    bands: [],
  },
  {
    id: "B-14",
    title: "N95 fit and leakage",
    claim:
      "Properly fitted N95 respirators show approximately 9% leakage, compared to 22–35% for other mask types.",
    source: "S-07",
    url: "https://doi.org/10.1080/15459624.2016.1225157",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["n95", "fit", "leakage", "mask", "respirator"],
    bands: [],
  },
  {
    id: "B-15",
    title: "Masks for children",
    claim:
      "A good mask fit is generally not achievable for young children due to face-size variability.",
    source: "S-07",
    url: "https://doi.org/10.1080/15459624.2016.1225157",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["children", "mask", "fit", "kids"],
    bands: [],
  },
  {
    id: "B-16",
    title: "Box-fan filters",
    claim:
      "DIY box-fan filters achieve particle removal comparable to commercial purifiers but are noisy (>50 dB).",
    source: "S-08",
    url: "https://doi.org/10.1016/j.scitotenv.2020.140393",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["diy", "box fan", "filter", "safety", "low cost"],
    bands: [],
  },
  {
    id: "B-17",
    title: "What the free air data is",
    claim:
      "CAMS provides modelled air-quality estimates on a ~45 km grid at 3-hourly intervals, served via Open-Meteo.",
    source: "S-09",
    url: "https://open-meteo.com/en/docs/air-quality-api",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: [
      "data",
      "source",
      "open-meteo",
      "cams",
      "model",
      "estimate",
      "accuracy",
      "monitor",
    ],
    bands: [],
  },
  {
    id: "B-18",
    title: "Winter smog sources in Delhi",
    claim:
      "Delhi winter PM2.5 source apportionment: ~27% secondary aerosols, ~23% transport, ~20% biomass burning.",
    source: "S-11",
    url: "https://caqm.nic.in",
    status: "secondary",
    checkedOn: "2026-11-20",
    tags: ["sources", "delhi", "ncr", "caqm", "transport", "biomass", "winter"],
    bands: [],
  },
  {
    id: "B-19",
    title: "Emissions per passenger-km",
    claim:
      "CO₂ emissions per passenger-km: metro 20.7–29.3 g, bus 29.5 g, car 89.9 g.",
    source: "S-12",
    url: "https://doi.org/10.1016/j.trd.2019.07.014",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["transport", "co2", "metro", "bus", "car", "carpool", "emissions"],
    bands: [],
  },
  {
    id: "B-20",
    title: "PM2.5 from burning wood/residue/dung",
    claim:
      "PM2.5 emission factors: wood 10.5 g/kg, crop residue 11.1 g/kg, dung cake 22.6 g/kg.",
    source: "S-13",
    url: "https://doi.org/10.1021/acs.est.8b02810",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: [
      "burning",
      "wood",
      "leaves",
      "residue",
      "dung",
      "pm2.5",
      "bonfire",
      "emission factor",
    ],
    bands: [],
  },
  {
    id: "B-21",
    title: "PM2.5 from burning garbage",
    claim: "Burning municipal waste produces 10.5 ± 8.8 g PM2.5 per kg.",
    source: "S-14",
    url: "https://doi.org/10.1016/j.atmosenv.2019.01.048",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["garbage", "waste", "burning", "pm2.5", "plastic"],
    bands: [],
  },
  {
    id: "B-22",
    title: "Electricity's carbon intensity",
    claim:
      "India's electricity grid carbon intensity is approximately 0.727 kg CO₂ per kWh.",
    source: "S-15",
    url: "https://cea.nic.in/co2-baseline-database",
    status: "secondary",
    checkedOn: "2026-11-20",
    tags: ["electricity", "grid", "heater", "co2", "purifier"],
    bands: [],
  },
  {
    id: "B-23",
    title: "Clean household fuels",
    claim:
      "WHO classifies LPG, biogas, natural gas, ethanol, and electricity as clean household fuels for cooking.",
    source: "S-16",
    url: "https://www.who.int/tools/clean-household-energy-solutions-toolkit",
    status: "verified",
    checkedOn: "2026-11-18",
    tags: ["lpg", "clean fuel", "cooking", "who", "stove", "induction"],
    bands: [],
  },

  // ── B-24 to B-30: Seed cards (no source yet) ──

  {
    id: "B-24",
    title: "Wet cleaning and HEPA vacuuming",
    claim:
      "Wet mopping and HEPA vacuuming reduce resuspended indoor dust compared to dry sweeping.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["dust", "sweeping", "mop", "vacuum", "hepa", "cleaning"],
    bands: [],
  },
  {
    id: "B-25",
    title: "Air conditioner and kitchen exhaust",
    claim:
      "Running an air conditioner in recirculation mode and using a kitchen exhaust while cooking can lower indoor PM levels.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: [
      "air conditioner",
      "ac",
      "recirculation",
      "kitchen",
      "exhaust",
      "cooking",
    ],
    bands: [],
  },
  {
    id: "B-26",
    title: "Smoking indoors",
    claim:
      "Indoor cigarette smoking is a major source of household PM2.5 and should be avoided.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["smoking", "cigarette", "indoor"],
    bands: [],
  },
  {
    id: "B-27",
    title: "Sealing gaps",
    claim:
      "Sealing gaps around doors and windows with weather-stripping reduces outdoor air infiltration.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["seal", "gaps", "weather strip", "draught", "tightness"],
    bands: [],
  },
  {
    id: "B-28",
    title: "Staying warm without fire",
    claim:
      "Layered clothing, electric heaters, and blankets provide warmth without combustion-related indoor pollution.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["warmth", "layers", "heater", "blanket", "winter", "heating"],
    bands: [],
  },
  {
    id: "B-29",
    title: "Outdoor workers",
    claim:
      "Outdoor workers such as guards, sweepers, and delivery riders face prolonged exposure and benefit from respirators and shift adjustments.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["workers", "guards", "sweepers", "delivery", "respirator", "shift"],
    bands: [],
  },
  {
    id: "B-30",
    title: "Generators and construction dust",
    claim:
      "Diesel generators and construction activity are significant local sources of PM2.5 and PM10.",
    source: "none",
    url: "",
    status: "seed",
    checkedOn: "",
    tags: ["generator", "construction", "dust", "diesel"],
    bands: [],
  },
] as const;

// ── Helpers ──

/** Look up a single evidence card by its id (e.g. "B-01"). */
export function findCard(id: string): EvidenceCard | undefined {
  return evidenceCards.find((c) => c.id === id);
}

/**
 * Full-text search across title, claim, tags, and source.
 * Returns up to `limit` matching cards (default 5).
 */
export function searchCards(query: string, limit = 5): EvidenceCard[] {
  const q = query.toLowerCase();
  return evidenceCards
    .filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.claim.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q)),
    )
    .slice(0, limit);
}

export { evidenceCards };
export default evidenceCards;
