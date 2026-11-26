// @req R-046, R-022
"use client";

import Link from "next/link";
import { GlassCard } from "@/ui/Glass";
import { useSettingsActions } from "@/features/settings/useSettingsActions";
import { AiSettingsCard } from "@/features/settings/AiSettingsCard";
import { AppearanceCard } from "@/features/settings/AppearanceCard";
import { DataPrivacyCard } from "@/features/settings/DataPrivacyCard";
import { DeleteConfirmModal } from "@/features/settings/DeleteConfirmModal";
import { t } from "@/copy/en";

export default function SettingsPage() {
  const s = useSettingsActions();

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-[var(--text-h1)] font-bold text-[var(--ink)]">{t("settings.title")}</h1>
        <div className="flex items-center gap-2">
          {s.canUndo && (
            <button
              onClick={() => s.undo()}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] transition-colors min-h-[36px]"
              aria-label={t("settings.undo")}
            >
              {t("settings.undo")}
            </button>
          )}
          <Link href="/today" className="text-xs font-medium text-[var(--brand-strong)] hover:underline">
            {t("nav.backToday")}
          </Link>
        </div>
      </div>

      {s.message && (
        <div
          role="status"
          className={`rounded-[var(--r-control)] px-3 py-2 text-sm font-medium flex justify-between items-center ${
            s.message.type === "success" ? "status-success" : "status-danger"
          }`}
        >
          <span>{s.message.text}</span>
          <button onClick={() => s.setMessage(null)} className="font-bold ml-2 text-xs" aria-label={t("a11y.close")}>
            ✕
          </button>
        </div>
      )}

      <AiSettingsCard
        aiEnabled={s.preferences.aiEnabled}
        geminiKey={s.geminiKeyInput}
        isTesting={s.isTestingKey}
        testStatus={s.keyTestStatus}
        onToggleAi={() => s.setPreferences({ aiEnabled: !s.preferences.aiEnabled })}
        onKeyChange={(val) => {
          s.setGeminiKeyInput(val);
          s.setKeyTestStatus(null);
        }}
        onSaveKey={s.handleSaveGeminiKey}
        onTestKey={s.handleTestGeminiKey}
      />

      <AppearanceCard preferences={s.preferences} onUpdate={s.setPreferences} />

      <GlassCard className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">{t("settings.sample.title")}</h2>
            <p className="text-xs text-[var(--muted)]">{t("settings.sample.desc")}</p>
          </div>
          <button
            onClick={() => s.setSampleMode(!s.sampleMode)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors min-h-[36px] ${
              s.sampleMode ? "bg-[var(--brand)]" : "bg-[var(--glass-border)]"
            }`}
            role="switch"
            aria-checked={s.sampleMode}
            aria-label={t("settings.sample.title")}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                s.sampleMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </GlassCard>

      <DataPrivacyCard
        fileInputRef={s.fileInputRef}
        onFileChange={s.handleFileChange}
        onExport={s.handleExport}
        onImportClick={s.handleImportClick}
        onRequestDelete={() => s.setShowDeleteModal(true)}
      />

      <DeleteConfirmModal
        open={s.showDeleteModal}
        onCancel={() => s.setShowDeleteModal(false)}
        onConfirm={s.handleConfirmDeleteAll}
      />
    </div>
  );
}
