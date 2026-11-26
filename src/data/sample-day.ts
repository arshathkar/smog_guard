// @req R-030
// Synthetic severe-smog day — 72 hours of hourly PM2.5 and PM10
// Appendix E.2: Clock frozen at 18 November 2026, 10:00 IST (UTC+05:30)
// yesterday = round(0.92 × today), tomorrow = round(0.55 × today), PM10 = round(1.5 × PM2.5)
// Status: synthetic, not real measurements — labelled as such in the app

/** Hourly PM2.5 values in µg/m³, index 0 = 00:00 local */
export const SAMPLE_PM25 = {
  yesterday: [
    288, 283, 279, 275, 280, 295, 322, 344, 339, 299, 248, 208, 174, 152, 140, 137, 150, 192, 248,
    293, 319, 334, 329, 309,
  ] as const,
  today: [
    313, 308, 303, 299, 304, 321, 350, 374, 369, 325, 270, 226, 189, 165, 152, 149, 163, 209, 270,
    319, 347, 363, 358, 336,
  ] as const,
  tomorrow: [
    172, 169, 167, 164, 167, 177, 193, 206, 203, 179, 148, 124, 104, 91, 84, 82, 90, 115, 148, 175,
    191, 200, 197, 185,
  ] as const,
} as const;

/** Hourly PM10 values in µg/m³, index 0 = 00:00 local */
export const SAMPLE_PM10 = {
  yesterday: [
    432, 424, 418, 412, 420, 442, 483, 516, 508, 448, 372, 312, 261, 228, 210, 206, 225, 288, 372,
    440, 478, 501, 494, 464,
  ] as const,
  today: [
    470, 462, 454, 448, 456, 482, 525, 561, 554, 488, 405, 339, 284, 248, 228, 224, 244, 314, 405,
    478, 520, 544, 537, 504,
  ] as const,
  tomorrow: [
    258, 254, 250, 246, 250, 266, 290, 309, 304, 268, 222, 186, 156, 136, 126, 123, 135, 172, 222,
    262, 286, 300, 296, 278,
  ] as const,
} as const;

/** The frozen clock: 18 November 2026, 10:00 IST (UTC+05:30) */
export const SAMPLE_CLOCK_UTC = "2026-11-18T04:30:00Z";
export const SAMPLE_HOUR = 10; // current hour in local time
export const SAMPLE_TIMEZONE = "Asia/Kolkata";

/** Build a flat 72-hour PM2.5 array: [yesterday 0–23, today 0–23, tomorrow 0–23] */
export function getSamplePM25Flat(): number[] {
  return [...SAMPLE_PM25.yesterday, ...SAMPLE_PM25.today, ...SAMPLE_PM25.tomorrow];
}

/** Build a flat 72-hour PM10 array */
export function getSamplePM10Flat(): number[] {
  return [...SAMPLE_PM10.yesterday, ...SAMPLE_PM10.today, ...SAMPLE_PM10.tomorrow];
}

/** Index of "today hour 0" in the flat 72-hour array */
export const TODAY_OFFSET = 24;

/** Index of "now" (today at SAMPLE_HOUR) in the flat array */
export const NOW_INDEX = TODAY_OFFSET + SAMPLE_HOUR; // 34
