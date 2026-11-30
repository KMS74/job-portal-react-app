import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const VARIANTS = {
  success: {
    Icon: CheckCircle2,
    wrap: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    Icon: AlertCircle,
    wrap: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200',
    icon: 'text-red-600 dark:text-red-400',
  },
  warning: {
    Icon: AlertTriangle,
    wrap: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    Icon: Info,
    wrap: 'border-primary-200 bg-primary-50 text-primary-900 dark:border-primary-900/60 dark:bg-primary-950/40 dark:text-primary-200',
    icon: 'text-primary-600 dark:text-primary-400',
  },
};

const AlertBanner = ({ variant = 'info', title, message, onDismiss, className = '' }) => {
  if (!message && !title) return null;
  const { Icon, wrap, icon } = VARIANTS[variant] || VARIANTS.info;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${wrap} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className={title ? 'mt-0.5 opacity-90' : 'font-medium'}>{message}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
