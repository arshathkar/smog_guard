import type { EvidenceCard } from "@/data/evidence/schema";

export const OFFICIAL_CARDS: readonly EvidenceCard[] = [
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
    tags: ["sensitive", "children", "elderly", "pregnancy", "asthma", "heart", "workers", "outdoor"],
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
    tags: ["burning", "wood", "coal", "dung", "incense", "mosquito coil", "cooking", "heating", "lpg", "electricity"],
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
];
