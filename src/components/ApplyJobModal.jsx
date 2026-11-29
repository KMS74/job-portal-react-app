import { useEffect, useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';

const ApplyJobModal = ({
  isOpen,
  onClose,
  onSubmit,
  job,
  isSubmitting = false,
}) => {
  const [coverLetter, setCoverLetter] = useState('');
  const titleId = useId();
  const textareaId = useId();
  const textareaRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setCoverLetter('');
    const previouslyFocused = document.activeElement;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => textareaRef.current?.focus(), 0);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, [isOpen, job?.id, isSubmitting]);

  if (!isOpen || !job) return null;

  const companyName = job.companyName || job.company || 'Company';
  const subtitle = [companyName, job.location].filter(Boolean).join(' • ');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    await onSubmit(coverLetter.trim());
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
      <div
        className="animate-fade-in absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-scale-in relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col items-center text-center mb-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 mb-4">
            <Check className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 id={titleId} className="text-xl font-bold text-slate-900 dark:text-white">
            Apply for this Job?
          </h2>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 px-4 py-3 text-center mb-5">
          <div className="font-semibold text-slate-900 dark:text-white">{job.title}</div>
          {subtitle && (
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>
          )}
        </div>

        <div className="mb-4">
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2"
          >
            Cover Letter{' '}
            <span className="font-normal text-slate-400 dark:text-slate-500">(Optional)</span>
          </label>
          <textarea
            ref={textareaRef}
            id={textareaId}
            rows={4}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            disabled={isSubmitting}
            placeholder="Write a brief cover letter to introduce yourself and explain why you're a great fit for this position..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none resize-y disabled:opacity-60"
          />
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {coverLetter.length} {coverLetter.length === 1 ? 'character' : 'characters'}
          </div>
        </div>

        <p className="text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6">
          Make sure your profile is up to date before submitting your application.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-primary-700 hover:to-purple-700 shadow-sm transition-all disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Application'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplyJobModal;
