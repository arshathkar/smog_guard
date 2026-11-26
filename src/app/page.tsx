import Link from "next/link";
import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

export default function LandingPage() {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[100dvh] px-[var(--sp-4)] py-[var(--sp-12)]">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[var(--brand)]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--on-brand)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">{t("app.name")}</h1>
        </div>

        <p className="text-lg text-[var(--muted)] leading-relaxed max-w-md mx-auto">
          {t("landing.heroLead")}
          <br />
          <strong className="text-[var(--ink)]">{t("landing.heroBold")}</strong>
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/setup"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-base font-semibold transition-colors min-h-[48px] shadow-sm hover:opacity-95 bg-[var(--brand)] text-[var(--on-brand)]"
          >
            {t("landing.ctaSetup")}
          </Link>
          <Link
            href="/today?sample=true"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-base font-semibold border-2 border-[var(--brand)] text-[var(--brand-strong)] transition-colors min-h-[48px] hover:bg-[var(--glass-2)]"
          >
            {t("landing.ctaSample")}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 max-w-3xl mx-auto w-full">
        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)] bg-[var(--glass-2)]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("landing.card1.title")}</h2>
          <p className="text-sm text-[var(--muted)]">{t("landing.card1.body")}</p>
        </GlassCard>

        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)] bg-[var(--glass-2)]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("landing.card2.title")}</h2>
          <p className="text-sm text-[var(--muted)]">{t("landing.card2.body")}</p>
        </GlassCard>

        <GlassCard className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1 text-[var(--brand-strong)] bg-[var(--glass-2)]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("landing.card3.title")}</h2>
          <p className="text-sm text-[var(--muted)]">{t("landing.card3.body")}</p>
        </GlassCard>
      </div>

      <p className="text-xs text-[var(--muted)] mt-12 text-center max-w-md space-x-2">
        <span>{t("landing.footer")}</span>
        <Link href="/about" className="text-[var(--brand-strong)] underline">
          {t("landing.aboutLink")}
        </Link>
      </p>
    </div>
  );
}
