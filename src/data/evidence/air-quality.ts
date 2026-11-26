import type { EvidenceCard } from "@/data/evidence/schema";

export const AIR_QUALITY_CARDS: readonly EvidenceCard[] = [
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
    claim: "The WHO recommends a 24-hour mean PM2.5 guideline value of 15 µg/m³.",
    source: "S-03",
    url: "https://www.who.int/publications/i/item/9789240034228",
    status: "secondary",
    checkedOn: "2026-11-18",
    tags: ["who", "guideline", "limit", "pm2.5", "pm10", "multiple"],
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
    tags: ["data", "source", "open-meteo", "cams", "model", "estimate", "accuracy", "monitor"],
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
];
