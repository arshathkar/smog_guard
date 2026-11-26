import { describe, expect, it } from "vitest";
import {
  fallbackAsk,
  fallbackCommunityNotice,
  fallbackImpactExplain,
  fallbackPlanNarrate,
} from "@/ai/fallback";

describe("fallbackPlanNarrate and fallbackImpactExplain", () => {
  it("builds calm summary for both none and explicit best windows", () => {
    const noWin = fallbackPlanNarrate({
      place: "Delhi",
      cat: "Severe",
      aqi: 417,
      who_x: 28,
      best_window: "none",
      a1_title: "Run HEPA",
      a1_effect: "60% lower",
    });
    expect(noWin.summary).toContain("Delhi");
    expect(noWin.summary).toContain("no good time outdoors");
    expect(noWin.tips).toEqual(["Run HEPA: 60% lower"]);

    const withWin = fallbackPlanNarrate({ best_window: "14:00-15:00" });
    expect(withWin.summary).toContain("14:00-15:00");
  });

  it("covers exposure, emissions, and burning impact templates", () => {
    expect(fallbackImpactExplain({ member: "Aarav", your_air: "55%" }).plain).toContain("Aarav");
    expect(fallbackImpactExplain({ city_track: "8.6 kg" }, "emissions").plain).toContain("8.6 kg");
    expect(fallbackImpactExplain({ city_track: "588 g" }, "burning").plain).toContain("588 g");
  });
});

describe("fallbackAsk and fallbackCommunityNotice", () => {
  it("matches core intent categories with evidence citations and optional purifier ops", () => {
    expect(fallbackAsk("Should I open windows?").citations).toContain("B-03");
    expect(fallbackAsk("Do paper masks block smog?").answer).toContain("N95");
    const pur = fallbackAsk("What CADR purifier do I need?");
    expect(pur.ops).toEqual([{ op: "SET_PURIFIER", roomId: "main", cadrM3h: 240 }]);
    expect(fallbackAsk("Can kids play outside today?").citations).toContain("B-02");
    expect(fallbackAsk("Is wood burning harmful?").citations).toContain("B-01");
  });

  it("uses supplied evidence IDs and falls back cleanly on unknown queries", () => {
    const retrieved = fallbackAsk("diesel generator exhaust dust nearby", ["B-30"]);
    expect(retrieved.citations).toContain("B-30");
    expect(retrieved.answer).toContain("[B-30]");

    const unknown = fallbackAsk("zzzzcompletelyunrelatedtokenzzzz");
    expect(unknown.citations).toEqual(["B-01", "B-03"]);
    expect(unknown.ops).toEqual([]);
  });

  it("formats printable and WhatsApp community notices", () => {
    const notice = fallbackCommunityNotice({
      date: "18 Nov",
      cat: "Severe",
      aqi: 417,
      plans: ["No night fires"],
    });
    expect(notice.title).toContain("18 Nov");
    expect(notice.body).toContain("No night fires");
    expect(notice.whatsapp).toContain("417");
  });
});
