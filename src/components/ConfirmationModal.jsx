import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';

const variants = {
  info: {
    Icon: Info,
    iconWrap: 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400',
    confirmBtn: 'bg-primary-600 hover:bg-primary-700',
  },
  warning: {
    Icon: AlertTriangle,
    iconWrap: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    confirmBtn: 'bg-amber-600 hover:bg-amber-700',
  },
  danger: {
    Icon: Trash2,
    iconWrap: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    confirmBtn: 'bg-red-600 hover:bg-red-700',
  },
  success: {
    Icon: CheckCircle2,
    iconWrap: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
    confirmBtn: 'bg-emerald-600 hover:bg-emerald-700',
  },
};

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'info', // 'info', 'warning', 'danger', 'success'
}) => {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Close on Escape, lock page scroll, and move focus into the dialog (restored on close).
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const { Icon, iconWrap, confirmBtn } = variants[type] || variants.info;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
      <div className="animate-fade-in absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="animate-scale-in relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex gap-4">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconWrap}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id={titleId} className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
            <p id={messageId} className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelRef} onClick={onClose} className="btn-secondary">
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`btn text-white ${confirmBtn}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
