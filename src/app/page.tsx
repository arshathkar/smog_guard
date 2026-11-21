import Link from "next/link";
import { GlassCard } from "@/ui/Glass";

export default function LandingPage() {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[100dvh] px-[var(--sp-4)] py-[var(--sp-12)]">
      {/* Hero */}
      <div className="max-w-xl mx-auto text-center space-y-6">
        {/* Logo / Name */}
        <div className="flex items-center justify-center gap-3 mb-2">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--on-brand)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            SmogGuard
          </h1>
        </div>

        <p className="text-lg text-[var(--muted)] leading-relaxed max-w-md mx-auto">
          In severe smog, every hour matters.
          <br />
          <strong className="text-[var(--ink)]">
            SmogGuard helps your family breathe cleaner air.
          </strong>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/setup"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-base font-semibold transition-colors min-h-[48px] shadow-sm hover:opacity-95"
            style={{
              backgroundColor: "var(--brand)",
              color: "var(--on-brand)",
            }}
          >
            Set up my home
          </Link>
          <Link
            href="/today?sample=true"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-base font-semibold border-2 transition-colors min-h-[48px] hover:bg-[var(--glass-2)]"
            style={{
              borderColor: "var(--brand)",
              color: "var(--brand-strong)",
            }}
          >
            Try the sample severe-smog day
          </Link>
        </div>
      </div>

      {/* Feature highlights without emojis (PRD R-015 compliant) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 max-w-3xl mx-auto w-full">
        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)]" style={{ backgroundColor: "var(--glass-2)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Hour-by-hour plan
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Know when to step out, what to do first, and how to keep
            each family member safer.
          </p>
        </GlassCard>

        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)]" style={{ backgroundColor: "var(--glass-2)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Indoor air hacks
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Size your purifier, know when to air the room, and make
            one room truly clean.
          </p>
        </GlassCard>

        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)]" style={{ backgroundColor: "var(--brand-strong)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--on-brand)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Honest impact
          </h2>
          <p className="text-sm text-[var(--muted)]">
            See what each choice does to your air and the city&apos;s air,
            with ranges and sources.
          </p>
        </GlassCard>
      </div>

      {/* Footer note */}
      <p className="text-xs text-[var(--muted)] mt-12 text-center max-w-md">
        No account needed. Everything stays on your device.
        <br />
        Air data: Open-Meteo (CAMS), CC BY 4.0. Health advice follows
        India&apos;s MoHFW/NCDC advisory.
      </p>
    </div>
  );
}
