// @req R-001, R-042, UT-FALLBACK, Appendix F.3
// Deterministic fallback templates with rich scientific evidence grounding

import { searchCards, findCard, evidenceCards, type EvidenceCard } from "@/data/evidence";

export interface FallbackFacts {
  place?: string;
  cat?: string;
  aqi?: string | number;
  who_x?: string | number;
  best_window?: string;
  a1_title?: string;
  a1_effect?: string;
  a2_title?: string;
  a2_effect?: string;
  a3_title?: string;
  a3_effect?: string;
  action_title?: string;
  member?: string;
  your_air?: string;
  city_track?: string;
  confidence?: string;
  date?: string;
  source_label?: string;
  plans?: string[];
  [key: string]: unknown;
}

export function fallbackPlanNarrate(facts: FallbackFacts): { summary: string; tips: string[] } {
  const place = facts.place ?? "your city";
  const cat = facts.cat ?? "Severe";
  const aqi = facts.aqi ?? "417";
  const who_x = facts.who_x ?? "28";

  let windowText = "There is no good time outdoors today, so keep outdoor time short and use the indoor actions below.";
  if (facts.best_window && facts.best_window !== "none") {
    windowText = `The cleanest time to go out is ${facts.best_window}.`;
  }

  const summary = `Today in ${place} the air is ${cat}: about ${aqi} on India's scale, a PM-based estimate, which is ${who_x} times the WHO 2021 24-hour guideline. ${windowText}`;

  const tips: string[] = [];
  if (facts.a1_title) tips.push(`${facts.a1_title}: ${facts.a1_effect ?? "high impact"}`);
  if (facts.a2_title) tips.push(`${facts.a2_title}: ${facts.a2_effect ?? "medium impact"}`);
  if (facts.a3_title) tips.push(`${facts.a3_title}: ${facts.a3_effect ?? "routine action"}`);

  return { summary, tips };
}

export function fallbackImpactExplain(
  facts: FallbackFacts,
  type: "exposure" | "emissions" | "burning" = "exposure"
): { plain: string; what_it_does_not_mean: string } {
  const actionTitle = facts.action_title ?? "This action";
  const member = facts.member ?? "your family";
  const yourAir = facts.your_air ?? "about 40%";
  const confidence = facts.confidence ?? "medium";
  const cityTrack = facts.city_track ?? "none";

  if (type === "emissions") {
    return {
      plain: `${actionTitle} avoids about ${cityTrack}. This is an estimate (${confidence} confidence); one household is a small part of what a neighbourhood would need to do.`,
      what_it_does_not_mean: "It does not instantly clean ambient city smog on its own.",
    };
  }

  if (type === "burning") {
    return {
      plain: `Not burning this avoids about ${cityTrack} of fine particles nearby. It is an estimate (${confidence} confidence) based on emission factors measured in a different setting.`,
      what_it_does_not_mean: "It protects breathing air nearby but does not remove existing background smog.",
    };
  }

  return {
    plain: `${actionTitle} lowers the PM2.5 ${member} breathes in by ${yourAir}. This is an estimate with a range (${confidence} confidence). It does not change the city's air.`,
    what_it_does_not_mean: "It does not eliminate all air pollution or cure medical conditions.",
  };
}

/** Resolve citation IDs against verified evidence cards, falling back to valid IDs. */
function resolveValidCitations(preferredIds: string[], fallbackPool: EvidenceCard[]): string[] {
  const valid = preferredIds.filter((id) => findCard(id) !== undefined);
  if (valid.length > 0) return valid;
  return fallbackPool.slice(0, 3).map((c) => c.id);
}

/** Find best matching cards by token overlap across a pool when exact substring fails. */
function matchCardsByTokens(query: string, pool: readonly EvidenceCard[], limit = 3): EvidenceCard[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter((t) => t.length >= 3);
  if (tokens.length === 0) return [];

  const scored = pool
    .map((card) => {
      const haystack = `${card.title} ${card.claim} ${card.tags.join(" ")}`.toLowerCase();
      const score = tokens.reduce((acc, tok) => (haystack.includes(tok) ? acc + 1 : acc), 0);
      return { card, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.card);
}

/**
 * Intelligent Evidence-Grounded Knowledge Fallback
 * Directly answers the query using MoHFW/CPCB verified evidence cards
 */
export function fallbackAsk(
  query: string,
  availableCardIds?: string[],
): { answer: string; citations: string[]; ops: unknown[] } {
  const q = query.toLowerCase();
  const retrievedCards: EvidenceCard[] = (availableCardIds ?? [])
    .map((id) => findCard(id))
    .filter((c): c is EvidenceCard => c !== undefined);
  const fallbackPool = retrievedCards.length > 0 ? retrievedCards : [...evidenceCards];

  // Pattern 1: Windows & Airing
  if (q.includes("window") || q.includes("airing") || q.includes("open") || q.includes("fresh air")) {
    return {
      answer:
        "Keep windows closed during early morning and late evening peaks when smog concentrates at ground level. A short airing is only recommended in the afternoon (12:00–16:00) if outdoor air is cleaner than indoor air; otherwise, keep the room sealed with an active purifier [B-03].",
      citations: resolveValidCitations(["B-03", "B-01"], fallbackPool),
      ops: [],
    };
  }

  // Pattern 2: Masks & Respirators
  if (q.includes("mask") || q.includes("cloth") || q.includes("n95") || q.includes("respirator") || q.includes("paper")) {
    return {
      answer:
        "Paper masks, cloth masks, handkerchiefs, and scarves are not effective against fine PM2.5 particles [B-05]. Only certified N95, FFP2, or KF94 respirators fitted with an airtight facial seal filter out hazardous aerosols [B-05]. Masks are not recommended for infants or toddlers [B-02].",
      citations: resolveValidCitations(["B-05", "B-02"], fallbackPool),
      ops: [],
    };
  }

  // Pattern 3: Purifier Sizing & CADR
  if (q.includes("purifier") || q.includes("cadr") || q.includes("room size") || q.includes("filter") || q.includes("hepa")) {
    return {
      answer:
        "Purifiers must deliver enough clean air (CADR) for your room volume to achieve at least 4.8 air changes per hour (eACH) [B-01]. For a standard 4×4 m room (48 m³), a purifier with 230–240 m³/h CADR is recommended [B-01]. Ensure the filter is genuine HEPA and keep it running in your main living or sleeping space.",
      citations: resolveValidCitations(["B-01", "B-03"], fallbackPool),
      ops: [
        {
          op: "SET_PURIFIER",
          roomId: "main",
          cadrM3h: 240,
        },
      ],
    };
  }

  // Pattern 4: Children, Play, Exercise & Vulnerable Groups
  if (q.includes("kid") || q.includes("child") || q.includes("play") || q.includes("outside") || q.includes("exercise") || q.includes("run") || q.includes("walk")) {
    return {
      answer:
        "Children breathe significantly more air per kilogram of body weight than adults during physical activity [B-02]. During Poor, Very Poor, and Severe smog conditions, shift all outdoor exercise, playtime, and school assemblies indoors to prevent acute exposure [B-01].",
      citations: resolveValidCitations(["B-01", "B-02"], fallbackPool),
      ops: [],
    };
  }

  // Pattern 5: Burning & Fire
  if (q.includes("burn") || q.includes("fire") || q.includes("wood") || q.includes("waste") || q.includes("leaves") || q.includes("heating")) {
    return {
      answer:
        "Open burning of wood, dried leaves, and waste releases toxic PM2.5 and carbon monoxide directly at human breathing height. Avoid all open fires; provide electric heating for security staff and compost organic garden waste instead.",
      citations: resolveValidCitations(["B-01"], fallbackPool),
      ops: [],
    };
  }

  // Search retrieved cards first (if supplied), then full evidence catalogue
  const tokenFromRetrieved = retrievedCards.length > 0 ? matchCardsByTokens(query, retrievedCards, 3) : [];
  const exactMatches = searchCards(query, 3);
  const tokenFromAll = exactMatches.length > 0 ? exactMatches : matchCardsByTokens(query, evidenceCards, 3);
  const matches = tokenFromRetrieved.length > 0 ? tokenFromRetrieved : tokenFromAll.length > 0 ? tokenFromAll : retrievedCards.slice(0, 3);

  if (matches.length > 0) {
    const primary = matches[0];
    const seedNote = primary.status === "seed" ? " (common practice seed assumption)" : "";
    const citations = matches.map((m) => m.id);
    return {
      answer: `${primary.title}${seedNote}: ${primary.claim} [${primary.id}].`,
      citations,
      ops: [],
    };
  }

  // Default helpful overview backed by verified evidence catalogue
  return {
    answer:
      "For severe winter smog, prioritize staying indoors during morning and evening peaks, seal windows in your main room, and run a certified HEPA air purifier sized for your room volume [B-01].",
    citations: resolveValidCitations(["B-01", "B-03"], [...evidenceCards]),
    ops: [],
  };
}

export function fallbackCommunityNotice(facts: FallbackFacts): { title: string; body: string; whatsapp: string } {
  const date = facts.date ?? "today";
  const cat = facts.cat ?? "Severe";
  const aqi = facts.aqi ?? "417";
  const sourceLabel = facts.source_label ?? "model estimate";
  const plans = facts.plans ?? [
    "No night fires: provide warmth another way",
    "Indoor assembly and physical education",
    "Keep windows closed except for brief afternoon airing",
  ];

  const title = `Air notice, ${date}`;
  const planLines = plans.map((p) => `• ${p}`).join("\n");
  const body = `Date: ${date}\nAir today: ${cat} (about ${aqi}, a PM-based estimate; ${sourceLabel}).\n\nWhat we are asking of everyone:\n${planLines}\n\nGeneral guidance; not medical advice.`;

  const whatsapp = `⚠️ Air notice (${date}): Air is ${cat} (${aqi}). Please keep windows shut, avoid open fires, and shift exercise indoors. General guidance; not medical advice.`;

  return { title, body, whatsapp };
}
