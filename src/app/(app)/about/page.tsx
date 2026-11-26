// @req R-016, R-017, R-023, §10.2
"use client";

import Link from "next/link";
import { GlassCard } from "@/ui/Glass";
import { AlignmentMatrixCard } from "@/features/about/AlignmentMatrixCard";
import { LimitsCard } from "@/features/about/LimitsCard";
import { DataSourcesCard } from "@/features/about/DataSourcesCard";
import { t } from "@/copy/en";

export default function AboutPage() {
  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("about.title")}</h1>
        <Link
          href="/today"
          className="text-xs font-semibold text-[var(--brand-strong)] hover:underline"
        >
          {t("nav.backToday")}
        </Link>
      </div>

      <GlassCard className="space-y-3">
        <p className="text-base text-[var(--ink)] leading-relaxed font-medium">
          {t("about.introLead")}
        </p>
        <p className="text-sm text-[var(--muted)]">{t("about.introBody")}</p>
      </GlassCard>

      <AlignmentMatrixCard />
      <LimitsCard />
      <DataSourcesCard />

      <footer className="text-xs text-[var(--muted)] pt-2 leading-relaxed">
        {t("about.footer")}
      </footer>
    </div>
  );
}
