import { createPortal } from 'react-dom';
import { useCallback, useRef } from 'react';
import { Trash2 } from 'lucide-react';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
}) {
  const dialogRef = useRef(null);

  const handleBackdropClick = useCallback((event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  if (!isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-sm"
        onClick={handleBackdropClick}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div
          ref={dialogRef}
          className="relative pointer-events-auto w-full max-w-md mx-4 rounded-xl border border-charcoal-200 bg-white shadow-2xl p-6"
        >
          <h2 id="confirm-dialog-title" className="text-lg font-bold text-charcoal-950">
            {title}
          </h2>
          <p className="mt-2 text-sm text-charcoal-600">{message}</p>
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-md border border-charcoal-300 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-charcoal-50 transition-colors cursor-pointer disabled:opacity-60"
              disabled={loading}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`inline-flex items-center justify-center rounded-md border px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                destructive
                  ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                  : 'border-charcoal-600 bg-charcoal-600 text-white hover:bg-charcoal-700'
              }`}
              disabled={loading}
            >
              {loading && (
                <span className="flex h-4 w-4 items-center justify-center">
                  <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l7-7.007z"></path>
                  </svg>
                </span>
              )}
              {confirmLabel}
              {destructive && <Trash2 className="ml-2 h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

export default ConfirmDialog;
