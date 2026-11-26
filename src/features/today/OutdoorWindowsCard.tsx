import { GlassCard } from "@/ui/Glass";
import { CATEGORY_INFO, hourlyLevel } from "@/engines/aqi";
import type { WindowResult } from "@/engines/windows";
import { t } from "@/copy/en";

interface OutdoorWindowsCardProps {
  wind: WindowResult;
  tomorrow: WindowResult;
}

function TodayWindowRow({ wind }: { wind: WindowResult }) {
  if (wind.state === "not_today") {
    return (
      <>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--danger-text)"
          strokeWidth="2"
          aria-hidden="true"
          className="shrink-0 mt-0.5"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
        <p className="text-sm text-[var(--ink)]">
          <strong>{t("today.window.noneTitle")}</strong>{" "}
          {t("today.window.cleanestHour", {
            hour: wind.leastBadHour,
            mean: wind.leastBadMean,
            cat: CATEGORY_INFO[hourlyLevel(wind.leastBadMean).category].label,
          })}
        </p>
      </>
    );
  }
  return (
    <>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--success-text)"
        strokeWidth="2"
        aria-hidden="true"
        className="shrink-0 mt-0.5"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="16,8 10,16 8,13" />
      </svg>
      <p className="text-sm text-[var(--ink)]">
        <strong>
          {wind.state === "allowed"
            ? t("today.window.allowedTitle")
            : t("today.window.cleanerTitle")}
          .
        </strong>{" "}
        {t("today.window.bestHour", {
          hour: wind.bestHour ?? wind.leastBadHour,
          mean: wind.bestMean ?? wind.leastBadMean,
        })}
      </p>
    </>
  );
}

/** Render safest outdoor activity windows for today and tomorrow from hourly PM2.5 (µg/m³). */
export function OutdoorWindowsCard({ wind, tomorrow }: OutdoorWindowsCardProps) {
  const tmrwMean = tomorrow.bestMean ?? tomorrow.leastBadMean;
  const tmrwCat = CATEGORY_INFO[hourlyLevel(tmrwMean).category].label;

  return (
    <GlassCard className="space-y-2">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("today.byHour")}</h2>
      <div className="flex items-start gap-2 py-1">
        <TodayWindowRow wind={wind} />
      </div>
      {tomorrow.bestHour !== null && (
        <div className="flex items-start gap-2 py-1 border-t border-[var(--glass-border)]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2"
            aria-hidden="true"
            className="shrink-0 mt-0.5"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <p className="text-sm text-[var(--ink)]">
            <strong>{t("today.window.tomorrow")}</strong>{" "}
            {tomorrow.state === "allowed"
              ? t("today.window.allowedTitle")
              : tomorrow.state === "cleaner_hours_only"
                ? `Best at ${tomorrow.bestHour}:00`
                : `Cleanest at ${tomorrow.leastBadHour}:00`}{" "}
            ({tmrwMean} µg/m³, {tmrwCat}).
          </p>
        </div>
      )}
    </GlassCard>
  );
}
