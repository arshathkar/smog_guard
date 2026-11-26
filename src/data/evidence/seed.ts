import type { EvidenceCard } from "@/data/evidence/schema";

export const SEED_CARDS: readonly EvidenceCard[] = [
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
    tags: ["air conditioner", "ac", "recirculation", "kitchen", "exhaust", "cooking"],
    bands: [],
  },
  {
    id: "B-26",
    title: "Smoking indoors",
    claim: "Indoor cigarette smoking is a major source of household PM2.5 and should be avoided.",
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
];
