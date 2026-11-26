import { GlassCard } from "@/ui/Glass";
import { t } from "@/copy/en";

interface NoticeGeneratorCardProps {
  drafting: boolean;
  notice: { title: string; body: string; whatsapp: string } | null;
  copiedKey: string | null;
  onDraft: () => void;
  onCopy: (text: string, key: string) => void;
}

function NoticePreview({ notice }: { notice: { title: string; body: string; whatsapp: string } }) {
  return (
    <div className="p-4 rounded-[var(--r-control)] bg-[var(--surface-solid)] border border-[var(--glass-border)] space-y-2 mt-2">
      <h3 className="font-bold text-sm text-[var(--ink)]">{notice.title}</h3>
      <pre className="text-xs text-[var(--ink)] font-sans whitespace-pre-wrap leading-relaxed">
        {notice.body}
      </pre>
      <div className="pt-2 border-t border-[var(--glass-border)]">
        <span className="text-[11px] font-semibold text-[var(--brand-strong)] block mb-1">
          {t("community.notice.waLabel")}
        </span>
        <p className="text-xs text-[var(--muted)] italic bg-[var(--glass-2)] p-2 rounded">
          {notice.whatsapp}
        </p>
      </div>
    </div>
  );
}

/** Render community notice drafting trigger and copy-to-clipboard notice/WhatsApp previews. */
export function NoticeGeneratorCard({
  drafting,
  notice,
  copiedKey,
  onDraft,
  onCopy,
}: NoticeGeneratorCardProps) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[var(--ink)]">{t("community.notice.title")}</h2>
        <span className="text-xs text-[var(--muted)]">{t("community.notice.subtitle")}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onDraft}
          disabled={drafting}
          className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--brand)] text-[var(--on-brand)] disabled:opacity-50 min-h-[36px] cursor-pointer"
        >
          {drafting ? t("community.notice.drafting") : t("community.notice.draft")}
        </button>
        {notice && (
          <>
            <button
              onClick={() => onCopy(notice.body, "notice")}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px]"
            >
              {copiedKey === "notice"
                ? t("community.notice.copied")
                : t("community.notice.copyBody")}
            </button>
            <button
              onClick={() => onCopy(notice.whatsapp, "wa")}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--brand)] text-[var(--brand-strong)] hover:bg-[var(--glass-2)] min-h-[36px]"
            >
              {copiedKey === "wa" ? t("community.notice.copied") : t("community.notice.copy")}
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--glass-border)] text-[var(--ink)] hover:bg-[var(--glass-2)] min-h-[36px]"
            >
              {t("community.notice.print")}
            </button>
          </>
        )}
      </div>
      {notice && <NoticePreview notice={notice} />}
    </GlassCard>
  );
}
