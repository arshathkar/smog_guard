import Link from "next/link";
import { GlassCard, StrongGlass } from "@/ui/Glass";
import { t } from "@/copy/en";

interface DataPrivacyCardProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
  onImportClick: () => void;
  onRequestDelete: () => void;
}

/** Render local-only data export, backup import, and device-wipe controls with privacy links. */
export function DataPrivacyCard({
  fileInputRef,
  onFileChange,
  onExport,
  onImportClick,
  onRequestDelete,
}: DataPrivacyCardProps) {
  return (
    <GlassCard className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink)]">{t("privacy.title")}</h2>
      <p className="text-sm text-[var(--muted)]">{t("privacy.summary")}</p>

      <div className="space-y-1">
        <p className="text-xs font-semibold text-[var(--muted)]">{t("privacy.leavesLabel")}</p>
        <ul className="text-xs text-[var(--muted)] list-disc pl-4 space-y-1">
          <li>{t("privacy.network.1")}</li>
          <li>{t("privacy.network.2")}</li>
          <li>{t("privacy.network.3")}</li>
        </ul>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileChange}
        accept="application/json,.json"
        className="hidden"
        aria-hidden="true"
      />

      <div className="flex flex-wrap gap-2 pt-2">
        <button
          onClick={onExport}
          className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors"
        >
          {t("settings.export")}
        </button>
        <button
          onClick={onImportClick}
          className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors"
        >
          {t("settings.import")}
        </button>
        <Link
          href="/setup"
          className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] transition-colors inline-flex items-center"
        >
          {t("settings.rerunSetup")}
        </Link>
      </div>

      <StrongGlass className="space-y-2 mt-4 border border-[var(--danger-text)]/20">
        <button
          onClick={onRequestDelete}
          className="px-4 py-2 rounded-[var(--r-control)] text-sm font-medium min-h-[36px] bg-[var(--danger-text)] text-white transition-opacity hover:opacity-90 cursor-pointer"
        >
          {t("settings.delete")}
        </button>
        <p className="text-xs text-[var(--muted)]">{t("settings.delete.confirm")}</p>
      </StrongGlass>
    </GlassCard>
  );
}
