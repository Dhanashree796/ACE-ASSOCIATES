import { createPortal } from 'react-dom';
import { useEffect, useCallback, useRef } from 'react';
import { X } from 'lucide-react';

const FOCUSABLE_SELECTORS = [
  'button',
  'input',
  'select',
  'textarea',
  'a[href]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function Modal({
  isOpen,
  onClose,
  title,
  loading = false,
  className = '',
  children,
}) {
  const dialogRef = useRef(null);
  const previousActiveElement = useRef(null);
  const onCloseRef = useRef(onClose);
  const wasOpen = useRef(false);

  // Keep the latest onClose callback without recreating handlers
  onCloseRef.current = onClose;

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Escape') {
      onCloseRef.current();
    }
  }, []);

  const trapFocus = useCallback((event) => {
    if (event.key !== 'Tab') return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusableElements = dialog.querySelectorAll(FOCUSABLE_SELECTORS);
    if (focusableElements.length === 0) return;
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }, []);

  const handleOverlayClick = useCallback((event) => {
    if (event.target === event.currentTarget) {
      onCloseRef.current();
    }
  }, []);

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      // Modal just opened — manage scroll, focus, and listeners once
      wasOpen.current = true;
      previousActiveElement.current = document.activeElement;
      document.body.style.overflow = 'hidden';

      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('keydown', trapFocus);

      // Focus the first focusable element when modal opens,
      // but do not steal focus if something inside is already focused
      requestAnimationFrame(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (dialog.contains(document.activeElement)) return;
        const focusableElements = dialog.querySelectorAll(FOCUSABLE_SELECTORS);
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        } else {
          dialog.focus();
        }
      });

      return () => {
        wasOpen.current = false;
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keydown', trapFocus);
        if (previousActiveElement.current?.isConnected) {
          previousActiveElement.current.focus();
        }
      };
    }

    if (!isOpen && wasOpen.current) {
      // Modal closed — cleanup
      wasOpen.current = false;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keydown', trapFocus);
      if (previousActiveElement.current?.isConnected) {
        previousActiveElement.current.focus();
      }
    }
  }, [isOpen, handleKeyDown, trapFocus]);

  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={handleOverlayClick}
      >
        <div
          className="absolute inset-0 bg-charcoal-900/40 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
        />
        {/* Modal surface */}
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={`relative z-50 w-full max-w-3xl mx-4 my-8 bg-white rounded-xl border border-charcoal-200 shadow-[var(--shadow-elevated)] animate-in fade-in slide-in-from-top-4 duration-200 overflow-hidden ${className}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-charcoal-200 bg-charcoal-50">
            <h3 className="text-lg font-semibold text-charcoal-950">{title}</h3>
            <button
              type="button"
              onClick={onCloseRef.current}
              disabled={loading}
              className="rounded-md text-charcoal-400 hover:text-charcoal-900 hover:bg-charcoal-100 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body - scrolls internally */}
          <div className="overflow-y-auto max-h-[85vh] pb-6 pt-4 px-6">
            {children}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

export default Modal;
