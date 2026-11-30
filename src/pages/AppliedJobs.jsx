import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, FileText, MapPin, ShieldAlert } from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from '../components/ConfirmationModal';
import CompanyLogo from '../components/CompanyLogo';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import AlertBanner from '../components/ui/AlertBanner';
import StatusBadge from '../components/ui/StatusBadge';
import { ListRowSkeleton } from '../components/ui/Skeletons';

const AppliedJobs = () => {
  const { appliedJobs, withdrawApplication } = useJobs();
  const { isJobSeeker, isAuthenticated, isLoading: authLoading } = useAuth();
  const [notification, setNotification] = useState(null);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [jobToWithdraw, setJobToWithdraw] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleWithdraw = (jobId) => {
    setJobToWithdraw(jobId);
    setShowWithdrawModal(true);
  };

  const confirmWithdraw = async () => {
    if (jobToWithdraw) {
      const result = await withdrawApplication(jobToWithdraw);
      setShowWithdrawModal(false);
      if (result.success) {
        showNotification(result.message, 'success');
      } else {
        showNotification(result.error, 'error');
      }
      setJobToWithdraw(null);
    }
  };

  const formatSalary = (min, max, currency = 'USD', period = 'year', fallbackSalary = '') => {
    const minNum = min != null && min !== '' ? Number(min) : NaN;
    const maxNum = max != null && max !== '' ? Number(max) : NaN;

    if (!Number.isNaN(minNum) && !Number.isNaN(maxNum)) {
      const symbol = currency === 'USD' ? '$' : `${currency} `;
      const fmt = (v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`);
      const suffix = period && period !== 'year' ? `/${period}` : '';
      return `${symbol}${fmt(minNum)} – ${symbol}${fmt(maxNum)}${suffix}`;
    }

    if (typeof fallbackSalary === 'string' && fallbackSalary.trim() && !fallbackSalary.includes('NaN')) {
      return fallbackSalary;
    }

    return null;
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    }
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (authLoading) {
    return (
      <div className="page-shell">
        <div className="container-page">
          <ListRowSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isJobSeeker) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={ShieldAlert}
            title={!isAuthenticated ? 'Please log in' : 'Access denied'}
            description={
              !isAuthenticated
                ? 'You need to be logged in to view your applied jobs.'
                : 'This page is only available for job seekers.'
            }
            actionLabel="Go home"
            actionTo="/"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container-page">
        <PageHeader
          eyebrow="Applications"
          title="My Applied Jobs"
          description="Track your job applications and their current review status."
          actions={
            <div className="card flex items-center gap-3 px-4 py-2.5">
              <BriefcaseBusiness className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
              <div className="text-sm">
                <span className="tabular font-bold text-slate-900 dark:text-white">{appliedJobs.length}</span>{' '}
                <span className="text-slate-500 dark:text-slate-400">total applications</span>
              </div>
            </div>
          }
        />

        {notification && (
          <AlertBanner
            variant={notification.type === 'success' ? 'success' : 'error'}
            message={notification.message}
            onDismiss={() => setNotification(null)}
            className="mb-6"
          />
        )}

        {appliedJobs.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications yet"
            description="You haven't applied for any jobs yet. Start browsing and find your next opportunity."
            actionLabel="Browse jobs"
            actionTo="/jobs"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {[...appliedJobs]
              .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
              .map((job) => {
                const companyLabel = job.companyName || job.company || 'Company';
                const salaryDisplay = formatSalary(
                  job.salaryMin,
                  job.salaryMax,
                  job.salaryCurrency,
                  job.salaryPeriod,
                  job.salary
                );
                const isWithdrawn = job.status?.toUpperCase() === 'WITHDRAWN';

                return (
                  <article key={job.applicationId || job.id} className="card-interactive p-6">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <CompanyLogo src={job.companyLogo} name={companyLabel} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              to={`/jobs/${job.id}`}
                              className="text-lg font-bold text-slate-900 transition-colors hover:text-primary-600 sm:text-xl dark:text-white dark:hover:text-primary-400"
                            >
                              {job.title}
                            </Link>
                            <StatusBadge status={job.status} />
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                            <span className="font-semibold text-primary-600 dark:text-primary-400">
                              {companyLabel}
                            </span>
                            {job.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                {job.location}
                              </span>
                            )}
                            {job.jobType && <span>{job.jobType}</span>}
                          </div>

                          {(job.workType || job.category || job.experienceLevel) && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {job.workType && <StatusBadge status={job.workType} label={job.workType} />}
                              {job.category && <span className="chip-primary">{job.category}</span>}
                              {job.experienceLevel && <span className="chip-neutral">{job.experienceLevel}</span>}
                            </div>
                          )}

                          {job.coverLetter && (
                            <p className="mt-3 line-clamp-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">Cover letter: </span>
                              {job.coverLetter}
                            </p>
                          )}

                          <p className="tabular mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                            Applied {getTimeAgo(job.appliedAt)} · Application #{job.applicationId}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                        {salaryDisplay && (
                          <div className="tabular text-lg font-extrabold text-slate-900 dark:text-white">
                            {salaryDisplay}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2.5">
                          <Link to={`/jobs/${job.id}`} className="btn-primary">
                            View job
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          {!isWithdrawn && (
                            <button
                              type="button"
                              onClick={() => handleWithdraw(job.id)}
                              className="btn-danger-outline"
                            >
                              Withdraw
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        onConfirm={confirmWithdraw}
        title="Withdraw Application?"
        message="Are you sure you want to withdraw your application? This action cannot be undone."
        confirmText="Yes, Withdraw"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default AppliedJobs;
