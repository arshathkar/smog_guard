// @req R-001, R-002, R-008, R-009, F1
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlassCard } from "@/ui/Glass";
import { useStore, createId } from "@/domain/store";
import { searchPlaces } from "@/air/client";
import {
  AGE_BANDS,
  AgeBandSchema,
  TIGHTNESS_VALUES,
  TightnessSchema,
  COOKING_FUELS,
  HEATING_TYPES,
  TRANSPORT_MODES,
  type AgeBand,
  type Member,
  type Room,
  type Place,
} from "@/domain/schema";

const AGE_LABELS: Record<AgeBand, string> = {
  infant: "Infant (< 1 yr)",
  toddler: "Toddler (1–2 yrs)",
  child_3_5: "Child (3–5 yrs)",
  child_6_10: "Child (6–10 yrs)",
  teen_11_15: "Teen (11–15 yrs)",
  teen_16_20: "Teen (16–20 yrs)",
  adult_21_40: "Adult (21–40 yrs)",
  adult_41_60: "Adult (41–60 yrs)",
  senior_61_80: "Senior (61–80 yrs)",
  senior_81_plus: "Senior (81+ yrs)",
};

export default function SetupPage() {
  const router = useRouter();

  // Store state & setters
  const storePlace = useStore((s) => s.place);
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const storeLifestyle = useStore((s) => s.lifestyle);

  const setPlace = useStore((s) => s.setPlace);
  const setMembersInStore = useStore((s) => s.setMembers);
  const setRoomsInStore = useStore((s) => s.setRooms);
  const setLifestyle = useStore((s) => s.setLifestyle);
  const setSampleMode = useStore((s) => s.setSampleMode);
  const setSetupComplete = useStore((s) => s.setSetupComplete);

  // Wizard step
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // AI sentence extract state
  const [aiSentence, setAiSentence] = useState("");
  const [aiExtracting, setAiExtracting] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);

  // Form local state
  const [currentPlace, setCurrentPlace] = useState<Place | null>(
    storePlace ?? {
      name: "Delhi, National Capital Territory of Delhi",
      lat: 28.61,
      lon: 77.23,
      timezone: "Asia/Kolkata",
    }
  );
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<Place[]>([]);
  const [searchingPlace, setSearchingPlace] = useState(false);

  // Members
  const [members, setMembers] = useState<Member[]>(
    storeMembers.length > 0
      ? storeMembers
      : [
          {
            id: "m-1",
            name: "You",
            ageBand: "adult_21_40",
            sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
            blocks: [],
          },
        ]
  );

  // Rooms
  const [rooms, setRooms] = useState<Room[]>(
    storeRooms.length > 0
      ? storeRooms
      : [
          {
            id: "room-main",
            name: "Living Room",
            kind: "living",
            length: 4.0,
            width: 4.0,
            height: 3.0,
            tightness: "average",
            purifierCadr: 240,
            purifierWatts: 40,
            purifierOnHours: [18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
            windowsOpenHours: [12, 13],
            isMain: true,
            indoorSources: [],
          },
        ]
  );

  // Lifestyle
  const [lifestyle, setLocalLifestyle] = useState(storeLifestyle);

  // Search places
  const handlePlaceSearch = async (q: string) => {
    setPlaceQuery(q);
    if (!q.trim()) {
      setPlaceResults([]);
      return;
    }
    setSearchingPlace(true);
    try {
      const res = await searchPlaces(q);
      setPlaceResults(res);
    } catch {
      setPlaceResults([]);
    } finally {
      setSearchingPlace(false);
    }
  };

  // Add Member
  const addMember = () => {
    if (members.length >= 8) return;
    const newId = createId("m");
    setMembers([
      ...members,
      {
        id: newId,
        name: `Member ${members.length + 1}`,
        ageBand: "adult_21_40",
        sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      },
    ]);
  };

  const removeMember = (id: string) => {
    if (members.length <= 1) return;
    setMembers(members.filter((m) => m.id !== id));
  };

  const updateMember = (id: string, updates: Partial<Member>) => {
    setMembers(members.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const updateLocalRoom = (id: string, updates: Partial<Room>) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  // Personalisation meter
  const meterLevel = (() => {
    if (currentPlace && members.length > 0 && rooms.length > 0 && (rooms[0].purifierCadr ?? 0) > 0 && lifestyle.commute) {
      return { label: "Detailed", pct: 100, color: "var(--success-text)" };
    }
    if (currentPlace && members.length > 0 && rooms.length > 0) {
      return { label: "Good", pct: 66, color: "var(--brand)" };
    }
    return { label: "Basic", pct: 33, color: "var(--warning-text)" };
  })();

  // Handle AI describe sentence extraction (F1.5)
  const handleAiExtract = async () => {
    if (!aiSentence.trim()) return;
    setAiExtracting(true);
    setAiFeedback(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "profile_extract@v1",
          input: aiSentence,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const ops = Array.isArray(json.output?.ops) ? json.output.ops : [];
        if (ops.length > 0 || json.output?.place_query) {
          let addedMembers = 0;
          for (const op of ops) {
            if (op.op === "ADD_MEMBER") {
              const parsedBand = AgeBandSchema.safeParse(op.ageBand);
              if (parsedBand.success) {
                setMembers((prev) =>
                  prev.length >= 8
                    ? prev
                    : [
                        ...prev,
                        {
                          id: createId("m-ai"),
                          name: `Member (${parsedBand.data})`,
                          ageBand: parsedBand.data,
                          sensitive: {
                            breathing: !!op.sensitive,
                            heart: false,
                            pregnancy: false,
                            extraCare: false,
                          },
                          blocks: [],
                        },
                      ]
                );
                addedMembers++;
              }
            }
            if (op.op === "SET_ROOM_TIGHTNESS") {
              const parsedTight = TightnessSchema.safeParse(op.tightness);
              if (parsedTight.success) {
                setRooms((prev) =>
                  prev.map((r, i) => (i === 0 ? { ...r, tightness: parsedTight.data } : r))
                );
              }
            }
            if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
              const cadr = Math.max(0, Math.min(2000, op.cadrM3h));
              setRooms((prev) =>
                prev.map((r, i) => (i === 0 ? { ...r, purifierCadr: cadr } : r))
              );
            }
          }
          if (json.output?.place_query) {
            handlePlaceSearch(json.output.place_query);
          }
          const memberNote = addedMembers > 0 ? ` (${addedMembers} member(s) added)` : "";
          setAiFeedback(`Applied ${ops.length} setup suggestions${memberNote}.`);
        } else {
          // Local heuristic extraction when AI fallback returns empty ops
          const lower = aiSentence.toLowerCase();
          let localHits = 0;
          if (lower.includes("noida")) {
            setCurrentPlace({ name: "Noida, Uttar Pradesh", lat: 28.57, lon: 77.33, timezone: "Asia/Kolkata" });
            localHits++;
          } else if (lower.includes("lucknow")) {
            setCurrentPlace({ name: "Lucknow, Uttar Pradesh", lat: 26.85, lon: 80.95, timezone: "Asia/Kolkata" });
            localHits++;
          } else if (lower.includes("delhi")) {
            setCurrentPlace({ name: "Delhi, National Capital Territory of Delhi", lat: 28.61, lon: 77.23, timezone: "Asia/Kolkata" });
            localHits++;
          }
          if (lower.includes("asthma") || lower.includes("breathing")) {
            setMembers((prev) =>
              prev.map((m, i) =>
                i === 0 ? { ...m, sensitive: { ...m.sensitive, breathing: true } } : m
              )
            );
            localHits++;
          }
          setAiFeedback(
            localHits > 0
              ? `Extracted ${localHits} initial setting(s). Review and adjust below.`
              : "Could not extract specific parameters. Fill the details manually below."
          );
        }
      } else {
        setAiFeedback("Could not reach AI extractor. Please enter details using the form below.");
      }
    } catch {
      setAiFeedback("AI assistant unavailable. Please enter details using the form below.");
    } finally {
      setAiExtracting(false);
    }
  };

  const handleFinish = () => {
    if (currentPlace) {
      setPlace(currentPlace);
    }
    setMembersInStore(members);
    setRoomsInStore(rooms);
    setLifestyle(lifestyle);
    setSampleMode(false);
    setSetupComplete(true);

    router.push("/today");
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">Set Up Your Home</h1>
        <p className="text-sm text-[var(--muted)]">
          Tailor SmogGuard for your location, family, and home geometry.
        </p>
      </div>

      {/* Personalisation Meter (PRD F1.6) */}
      <GlassCard className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--muted)] uppercase tracking-wider">
            Personalisation Level
          </span>
          <span className="font-bold" style={{ color: meterLevel.color }}>
            {meterLevel.label} ({meterLevel.pct}%)
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden bg-[var(--glass-2)]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${meterLevel.pct}%`, backgroundColor: meterLevel.color }}
          />
        </div>
      </GlassCard>

      {/* AI One-Sentence Description (PRD F1.5) */}
      <GlassCard className="space-y-3 border-2 border-[var(--brand)]/20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--brand)] animate-pulse" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Quick Setup with AI (Optional)</h2>
        </div>
        <p className="text-xs text-[var(--muted)]">
          Describe your home in one sentence (e.g. &ldquo;We are four in a 2BHK in Noida, my father has asthma, I drive 12 km to work&rdquo;).
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={aiSentence}
            onChange={(e) => setAiSentence(e.target.value)}
            placeholder="Type your household description..."
            className="flex-1 px-3 py-2 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
          />
          <button
            onClick={handleAiExtract}
            disabled={aiExtracting || !aiSentence.trim()}
            className="px-4 py-2 rounded-[var(--r-control)] text-xs font-semibold text-[var(--on-brand)] disabled:opacity-50 min-h-[38px] transition-opacity"
            style={{ backgroundColor: "var(--brand)" }}
          >
            {aiExtracting ? "Extracting..." : "Auto-fill"}
          </button>
        </div>
        {aiFeedback && (
          <p className="text-xs font-medium text-[var(--brand-strong)] bg-[var(--glass-2)] p-2 rounded">
            {aiFeedback}
          </p>
        )}
      </GlassCard>

      {/* Wizard Steps Tabs */}
      <div className="flex border-b border-[var(--glass-border)] pb-2 gap-2 overflow-x-auto" role="tablist">
        {[
          { num: 1, title: "1. Location" },
          { num: 2, title: "2. Family" },
          { num: 3, title: "3. Rooms" },
          { num: 4, title: "4. Routine" },
        ].map((s) => (
          <button
            key={s.num}
            role="tab"
            aria-selected={step === s.num}
            onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
              step === s.num
                ? "text-[var(--on-brand)] bg-[var(--brand)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      {/* Step 1: Location */}
      {step === 1 && (
        <GlassCard className="space-y-4">
          <h2 className="text-base font-bold text-[var(--ink)]">Your Location (F1.1)</h2>
          <p className="text-xs text-[var(--muted)]">
            Used to fetch hourly CAMS PM2.5 forecasts from Open-Meteo. Coordinates are rounded to ~10 km (0.1°) for privacy.
          </p>

          <div className="space-y-2">
            <input
              type="search"
              value={placeQuery}
              onChange={(e) => handlePlaceSearch(e.target.value)}
              placeholder="Search your city or locality (e.g. Lucknow, Delhi)..."
              className="w-full px-3 py-2 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
            />
            {searchingPlace && <p className="text-xs text-[var(--muted)]">Searching places...</p>}
            {placeResults.length > 0 && (
              <div className="space-y-1 p-2 rounded bg-[var(--glass-2)] max-h-40 overflow-y-auto">
                {placeResults.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setCurrentPlace(p);
                      setPlaceResults([]);
                      setPlaceQuery("");
                    }}
                    className="w-full text-left p-1.5 rounded text-xs text-[var(--ink)] hover:bg-[var(--glass-strong)] flex justify-between"
                  >
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-[var(--muted)]">{p.lat.toFixed(2)}°, {p.lon.toFixed(2)}°</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {currentPlace && (
            <div className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] flex items-center justify-between">
              <div>
                <span className="text-xs text-[var(--muted)] block">Selected Place:</span>
                <span className="text-sm font-bold text-[var(--ink)]">{currentPlace.name}</span>
              </div>
              <span className="text-xs text-[var(--success-text)] font-semibold">✓ Ready</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2 rounded-full text-sm font-semibold text-[var(--on-brand)]"
              style={{ backgroundColor: "var(--brand)" }}
            >
              Continue to Family →
            </button>
          </div>
        </GlassCard>
      )}

      {/* Step 2: Family */}
      {step === 2 && (
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">Household Members (F1.2)</h2>
              <p className="text-xs text-[var(--muted)]">
                Children and seniors have higher breathing rates and stricter advice thresholds.
              </p>
            </div>
            <button
              onClick={addMember}
              disabled={members.length >= 8}
              className="px-3 py-1 text-xs font-semibold rounded-full border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] disabled:opacity-50 min-h-[32px]"
            >
              + Add Member
            </button>
          </div>

          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] space-y-2 border border-[var(--glass-border)]">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) => updateMember(m.id, { name: e.target.value })}
                    className="font-bold text-sm bg-transparent border-b border-transparent hover:border-[var(--glass-border)] focus:border-[var(--brand)] text-[var(--ink)] px-1"
                    placeholder="Nickname"
                  />
                  {members.length > 1 && (
                    <button
                      onClick={() => removeMember(m.id)}
                      className="text-xs text-[var(--danger-text)] hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[var(--muted)] block mb-1">Age Group</label>
                    <select
                      value={m.ageBand}
                      onChange={(e) => updateMember(m.id, { ageBand: e.target.value as AgeBand })}
                      className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] text-xs"
                    >
                      {AGE_BANDS.map((band) => (
                        <option key={band} value={band}>
                          {AGE_LABELS[band]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="text-[var(--muted)] block mb-1">Sensitivity Flags</span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={m.sensitive.breathing}
                        onChange={(e) =>
                          updateMember(m.id, {
                            sensitive: { ...m.sensitive, breathing: e.target.checked },
                          })
                        }
                        className="accent-[var(--brand)] rounded"
                      />
                      <span>Asthma / Breathing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={m.sensitive.heart}
                        onChange={(e) =>
                          updateMember(m.id, {
                            sensitive: { ...m.sensitive, heart: e.target.checked },
                          })
                        }
                        className="accent-[var(--brand)] rounded"
                      />
                      <span>Heart condition</span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-5 py-2 rounded-full text-sm font-semibold text-[var(--on-brand)]"
              style={{ backgroundColor: "var(--brand)" }}
            >
              Continue to Rooms →
            </button>
          </div>
        </GlassCard>
      )}

      {/* Step 3: Rooms */}
      {step === 3 && (
        <GlassCard className="space-y-4">
          <h2 className="text-base font-bold text-[var(--ink)]">Rooms & Air Purifier (F1.3)</h2>
          <p className="text-xs text-[var(--muted)]">
            Used by the single-zone indoor mass balance engine to calculate air changes and smoke removal.
          </p>

          {rooms.map((r) => (
            <div key={r.id} className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] space-y-3 border border-[var(--glass-border)]">
              <span className="font-bold text-sm text-[var(--ink)]">{r.name} (Main Room)</span>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[var(--muted)] block mb-1">Length (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={r.length}
                    onChange={(e) =>
                      updateLocalRoom(r.id, { length: Math.max(1, parseFloat(e.target.value) || 4) })
                    }
                    className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="text-[var(--muted)] block mb-1">Width (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={r.width}
                    onChange={(e) =>
                      updateLocalRoom(r.id, { width: Math.max(1, parseFloat(e.target.value) || 4) })
                    }
                    className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="text-[var(--muted)] block mb-1">Height (m)</label>
                  <input
                    type="number"
                    step="0.2"
                    min="2"
                    value={r.height}
                    onChange={(e) =>
                      updateLocalRoom(r.id, { height: Math.max(2, parseFloat(e.target.value) || 3) })
                    }
                    className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[var(--muted)] block mb-1">Air Purifier CADR (m³/h)</label>
                  <input
                    type="number"
                    min="0"
                    max="2000"
                    value={r.purifierCadr ?? 0}
                    onChange={(e) =>
                      updateLocalRoom(r.id, { purifierCadr: Math.max(0, parseInt(e.target.value, 10) || 0) })
                    }
                    placeholder="0 if none"
                    className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] font-semibold"
                  />
                  <span className="text-[10px] text-[var(--muted)]">Check rating label on unit</span>
                </div>
                <div>
                  <label className="text-[var(--muted)] block mb-1">Room Tightness</label>
                  <select
                    value={r.tightness}
                    onChange={(e) => {
                      const parsed = TightnessSchema.safeParse(e.target.value);
                      if (parsed.success) updateLocalRoom(r.id, { tightness: parsed.data });
                    }}
                    className="w-full px-2 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] capitalize"
                  >
                    {TIGHTNESS_VALUES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[var(--muted)]">Average = typical Indian flat</span>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="px-5 py-2 rounded-full text-sm font-semibold text-[var(--on-brand)]"
              style={{ backgroundColor: "var(--brand)" }}
            >
              Continue to Routine →
            </button>
          </div>
        </GlassCard>
      )}

      {/* Step 4: Routine & Lifestyle */}
      {step === 4 && (
        <GlassCard className="space-y-4">
          <h2 className="text-base font-bold text-[var(--ink)]">Daily Routine & Choices (F1.4)</h2>
          <p className="text-xs text-[var(--muted)]">
            Helps rank emissions savings from commute, heating, and cooking choices.
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[var(--muted)] block mb-1">Cooking Fuel</label>
              <select
                value={lifestyle.cookingFuel}
                onChange={(e) =>
                  setLocalLifestyle({ ...lifestyle, cookingFuel: e.target.value as typeof COOKING_FUELS[number] })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] uppercase"
              >
                {COOKING_FUELS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[var(--muted)] block mb-1">Winter Heating</label>
              <select
                value={lifestyle.heating}
                onChange={(e) =>
                  setLocalLifestyle({ ...lifestyle, heating: e.target.value as typeof HEATING_TYPES[number] })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] capitalize"
              >
                {HEATING_TYPES.map((h) => (
                  <option key={h} value={h}>
                    {h.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded bg-[var(--glass-2)] space-y-2">
              <span className="font-semibold text-[var(--ink)] block">Commute</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[var(--muted)] block mb-1">Mode</label>
                  <select
                    value={lifestyle.commute?.mode ?? "car"}
                    onChange={(e) =>
                      setLocalLifestyle({
                        ...lifestyle,
                        commute: {
                          ...(lifestyle.commute ?? { km: 15, daysPerWeek: 5, occupants: 1 }),
                          mode: e.target.value as typeof TRANSPORT_MODES[number],
                        },
                      })
                    }
                    className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] capitalize"
                  >
                    {TRANSPORT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[var(--muted)] block mb-1">One-way distance (km)</label>
                  <input
                    type="number"
                    min="0"
                    value={lifestyle.commute?.km ?? 15}
                    onChange={(e) =>
                      setLocalLifestyle({
                        ...lifestyle,
                        commute: {
                          ...(lifestyle.commute ?? { mode: "car", daysPerWeek: 5, occupants: 1 }),
                          km: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-2 py-1 rounded border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)]"
                  />
                </div>
              </div>
            </div>

            <div className="p-2 space-y-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lifestyle.hasRespirator}
                  onChange={(e) =>
                    setLocalLifestyle({ ...lifestyle, hasRespirator: e.target.checked })
                  }
                  className="accent-[var(--brand)] rounded w-4 h-4"
                />
                <span className="font-medium text-[var(--ink)]">Household has certified N95 respirators</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer ml-6">
                <input
                  type="checkbox"
                  checked={lifestyle.fitChecked}
                  onChange={(e) =>
                    setLocalLifestyle({ ...lifestyle, fitChecked: e.target.checked })
                  }
                  className="accent-[var(--brand)] rounded w-4 h-4"
                />
                <span className="text-[var(--muted)]">Fit checked with seal test (no air leak around nose/chin)</span>
              </label>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[var(--glass-border)]">
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              ← Back
            </button>
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-full text-sm font-bold text-[var(--on-brand)] shadow-md transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: "var(--brand)" }}
            >
              Finish Setup & View Today&apos;s Plan ✓
            </button>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
