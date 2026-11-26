import type { EvidenceCard } from "@/data/evidence/schema";

export const INDOOR_MASK_CARDS: readonly EvidenceCard[] = [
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
];
