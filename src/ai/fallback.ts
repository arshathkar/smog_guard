// @req R-001, R-042, UT-FALLBACK, Appendix F.3
// Deterministic fallback templates when AI is disabled or check fails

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

export function fallbackImpactExplain(facts: FallbackFacts, type: "exposure" | "emissions" | "burning" = "exposure"): { plain: string; what_it_does_not_mean: string } {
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

export function fallbackAsk(query: string, availableCardIds?: string[]): { answer: string; citations: string[]; ops: unknown[] } {
  return {
    answer: "I can't use AI right now. Here are the most relevant verified air quality guidelines.",
    citations: (availableCardIds ?? ["B-01", "B-03", "B-05"]).slice(0, 3),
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
