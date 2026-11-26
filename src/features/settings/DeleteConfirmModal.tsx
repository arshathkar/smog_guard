import { t } from "@/copy/en";

interface DeleteConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** In-page confirmation modal before erasing all local device storage. */
export function DeleteConfirmModal({ open, onCancel, onConfirm }: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="glass-strong max-w-md w-full p-6 rounded-2xl border border-[var(--danger-text)]/30 space-y-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 status-danger">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 id="delete-modal-title" className="text-base font-bold text-[var(--ink)]">
              {t("settings.deleteModal.title")}
            </h3>
            <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
              {t("settings.deleteModal.desc")}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--glass-border)]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--glass-border)] hover:bg-[var(--glass-2)] transition-colors min-h-[36px] cursor-pointer"
          >
            {t("settings.deleteModal.cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-full text-xs font-bold text-white bg-[var(--danger-text)] hover:opacity-90 transition-opacity min-h-[36px] shadow-sm cursor-pointer"
          >
            {t("settings.deleteModal.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
