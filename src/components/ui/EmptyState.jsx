import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  secondaryAction,
  className = '',
}) => {
  return (
    <div className={`card px-6 py-14 text-center sm:px-10 ${className}`}>
      {Icon && (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
      )}
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}
      {(actionLabel || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionTo && (
            <Link to={actionTo} className="btn-primary">
              {actionLabel}
            </Link>
          )}
          {actionLabel && !actionTo && onAction && (
            <button type="button" onClick={onAction} className="btn-primary">
              {actionLabel}
            </button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
