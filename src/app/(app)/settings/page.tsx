// @req R-046, R-022
"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { GlassCard, StrongGlass } from "@/ui/Glass";
import { useStore } from "@/domain/store";
import { AppStateSchema, type AppState, STORAGE_KEY } from "@/domain/schema";

export default function SettingsPage() {
  const preferences = useStore((s) => s.preferences);
  const setPreferences = useStore((s) => s.setPreferences);
  const sampleMode = useStore((s) => s.sampleMode);
  const setSampleMode = useStore((s) => s.setSampleMode);
  const canUndo = useStore((s) => s.canUndo);
  const undo = useStore((s) => s.undo);

  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    try {
      const state = useStore.getState();
      const exportData: Partial<AppState> = {
        version: state.version,
        members: state.members,
        rooms: state.rooms,
        lifestyle: state.lifestyle,
        place: state.place,
        air: state.air,
        calibration: state.calibration,
        community: state.community,
        preferences: state.preferences,
        setupComplete: state.setupComplete,
        sampleMode: state.sampleMode,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `smogguard-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMessage({ text: "Data exported successfully.", type: "success" });
    } catch {
      setMessage({ text: "Failed to export data.", type: "error" });
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const result = AppStateSchema.safeParse(parsed);
        if (!result.success) {
          setMessage({
            text: `Invalid backup file: ${result.error.issues.map((i) => i.message).join(", ")}`,
            type: "error",
          });
          return;
        }

        // Apply valid state
        const validState = result.data;
        useStore.setState({
          ...validState,
          _undoStack: [],
          canUndo: false,
        });

        setMessage({ text: "Data imported and restored successfully.", type: "success" });
      } catch {
        setMessage({ text: "Could not parse JSON from the selected file.", type: "error" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDeleteAll = () => {
    if (window.confirm("Are you sure you want to delete all data on this device? This will remove all household details and reset preferences. This cannot be undone.")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + ".backup");
        window.location.reload();
      } catch {
        setMessage({ text: "Failed to clear localStorage.", type: "error" });
      }
    }
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">Settings</h1>
        <div className="flex items-center gap-2">
          {canUndo && (
            <button
              onClick={() => undo()}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] transition-colors min-h-[36px]"
              aria-label="Undo last change"
            >
              Undo last edit
            </button>
          )}
          <Link
            href="/today"
            className="text-xs font-medium text-[var(--brand-strong)] hover:underline"
          >
            ← Back to Today
          </Link>
        </div>
      </div>

      {message && (
        <div
          role="status"
          className="rounded-[var(--r-control)] px-3 py-2 text-sm font-medium flex justify-between items-center"
          style={{
            backgroundColor: message.type === "success" ? "var(--success-bg)" : "var(--danger-bg)",
            color: message.type === "success" ? "var(--success-text)" : "var(--danger-text)",
          }}
        >
          <span>{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            className="font-bold ml-2 text-xs"
            aria-label="Dismiss message"
          >
            ✕
          </button>
        </div>
      )}

      {/* AI Toggle */}
      <GlassCard className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">Allow AI help</h2>
            <p className="text-xs text-[var(--muted)]">
              When on, a city name, age groups, your question and computed facts
              are sent to our server and a model provider. Never your medical conditions or identity.
            </p>
          </div>
          <button
            onClick={() => setPreferences({ aiEnabled: !preferences.aiEnabled })}
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px]"
            style={{
              backgroundColor: preferences.aiEnabled ? "var(--brand)" : "var(--glass-border)",
            }}
            role="switch"
            aria-checked={preferences.aiEnabled}
            aria-label="Allow AI help"
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                preferences.aiEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </GlassCard>

      {/* Appearance */}
      <GlassCard className="space-y-4">
        <h2 className="text-base font-semibold text-[var(--ink)]">Appearance & Accessibility</h2>

        {/* Theme */}
        <div className="space-y-2">
          <label className="text-sm text-[var(--ink)] font-medium block">Theme</label>
          <div className="flex gap-2">
            {(["light", "dark", "system"] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setPreferences({ theme: opt })}
                className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] capitalize transition-colors ${
                  preferences.theme === opt
                    ? "text-[var(--on-brand)]"
                    : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
                }`}
                style={preferences.theme === opt ? { backgroundColor: "var(--brand)" } : {}}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Glass effects */}
        <div className="space-y-2">
          <label className="text-sm text-[var(--ink)] font-medium block">Glass effects</label>
          <div className="flex gap-2">
            {[
              { label: "Full", value: false },
              { label: "Reduced", value: true },
            ].map((opt) => (
              <button
                key={opt.label}
                onClick={() => setPreferences({ glassReduced: opt.value })}
                className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] transition-colors ${
                  preferences.glassReduced === opt.value
                    ? "text-[var(--on-brand)]"
                    : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
                }`}
                style={preferences.glassReduced === opt.value ? { backgroundColor: "var(--brand)" } : {}}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contrast */}
        <div className="space-y-2">
          <label className="text-sm text-[var(--ink)] font-medium block">Contrast</label>
          <div className="flex gap-2">
            {[
              { label: "Standard", value: false },
              { label: "High", value: true },
            ].map((opt) => (
              <button
                key={opt.label}
                onClick={() => setPreferences({ contrastHigh: opt.value })}
                className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] transition-colors ${
                  preferences.contrastHigh === opt.value
                    ? "text-[var(--on-brand)]"
                    : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
                }`}
                style={preferences.contrastHigh === opt.value ? { backgroundColor: "var(--brand)" } : {}}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text Size */}
        <div className="space-y-2">
          <label className="text-sm text-[var(--ink)] font-medium block">Text Size</label>
          <div className="flex gap-2">
            {(["normal", "large", "larger"] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setPreferences({ textSize: opt })}
                className={`px-3 py-1.5 rounded-full text-sm font-medium min-h-[36px] capitalize transition-colors ${
                  preferences.textSize === opt
                    ? "text-[var(--on-brand)]"
                    : "text-[var(--muted)] border border-[var(--glass-border)] hover:text-[var(--ink)]"
                }`}
                style={preferences.textSize === opt ? { backgroundColor: "var(--brand)" } : {}}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Reduced Motion */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <div>
            <h3 className="text-sm font-medium text-[var(--ink)]">Reduced motion</h3>
            <p className="text-xs text-[var(--muted)]">Turns off background pulse and smooth transitions</p>
          </div>
          <button
            onClick={() => setPreferences({ motionReduced: !preferences.motionReduced })}
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px]"
            style={{
              backgroundColor: preferences.motionReduced ? "var(--brand)" : "var(--glass-border)",
            }}
            role="switch"
            aria-checked={preferences.motionReduced}
            aria-label="Reduce motion"
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                preferences.motionReduced ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </GlassCard>

      {/* Demo / Sample mode */}
      <GlassCard className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">Sample severe-smog day</h2>
            <p className="text-xs text-[var(--muted)]">
              When enabled, shows the frozen 72-hour severe smog dataset from Delhi (frozen at Nov 18, 2026 10:00 IST).
            </p>
          </div>
          <button
            onClick={() => setSampleMode(!sampleMode)}
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px]"
            style={{
              backgroundColor: sampleMode ? "var(--brand)" : "var(--glass-border)",
            }}
            role="switch"
            aria-checked={sampleMode}
            aria-label="Sample mode"
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                sampleMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </GlassCard>

      {/* Data Management */}
      <GlassCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">Your data</h2>
        <p className="text-sm text-[var(--muted)]">
          No accounts. No tracking. Your household stays on this device.
        </p>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--muted)]">What leaves this device:</p>
          <ul className="text-xs text-[var(--muted)] list-disc pl-4 space-y-1">
            <li>Place search: the text you type, sent directly to Open-Meteo.</li>
            <li>Air data: your location rounded to about 10 km (0.1°), sent to Open-Meteo.</li>
            <li>AI help (only if on): question, age bands, and computed facts.</li>
          </ul>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/json,.json"
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors"
          >
            Export my data
          </button>
          <button
            onClick={handleImportClick}
            className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors"
          >
            Import data
          </button>
          <Link
            href="/setup"
            className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] transition-colors inline-flex items-center"
          >
            Re-run Setup Wizard
          </Link>
        </div>

        <StrongGlass className="space-y-2 mt-4 border border-[var(--danger-text)]/20">
          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--danger-text)" }}
          >
            Delete everything on this device
          </button>
          <p className="text-xs text-[var(--muted)]">
            This removes your household, rooms, ledger and settings from this device. It cannot be undone.
          </p>
        </StrongGlass>
      </GlassCard>
    </div>
  );
}
