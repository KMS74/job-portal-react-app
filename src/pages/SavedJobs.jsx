import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownUp,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useAuth } from '../context/AuthContext';
import ApplyJobModal from '../components/ApplyJobModal';
import CompanyLogo from '../components/CompanyLogo';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import AlertBanner from '../components/ui/AlertBanner';
import StatusBadge from '../components/ui/StatusBadge';
import Pagination from '../components/ui/Pagination';
import { ListRowSkeleton } from '../components/ui/Skeletons';
import * as savedJobService from '../services/savedJobService';

const SORT_OPTIONS = [
  { value: 'postedDate', label: 'Posted Date' },
  { value: 'title', label: 'Job Title' },
  { value: 'salaryMax', label: 'Highest Salary' },
  { value: 'applicationDeadline', label: 'Application Deadline' },
  { value: 'company.name', label: 'Company Name' },
];

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const SavedJobs = () => {
  const { unsaveJob, applyForJob, isJobApplied, totalSavedJobs } = useJobs();
  const { isJobSeeker, isAuthenticated, isLoading: authLoading } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState(null);
  const [removingJobId, setRemovingJobId] = useState(null);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [jobToApply, setJobToApply] = useState(null);

  const [sortBy, setSortBy] = useState('postedDate');
  const [sortDir, setSortDir] = useState('desc');
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const showNotification = useCallback((message, type = 'success', action = null) => {
    setNotification({ message, type, action });
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  const fetchSavedJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const pageData = await savedJobService.getSavedJobs({
        page: pageNumber,
        size: pageSize,
        sortBy,
        sortDir,
      });

      const content = Array.isArray(pageData?.content)
        ? pageData.content
        : Array.isArray(pageData)
          ? pageData
          : [];

      setJobs(content);
      setTotalPages(pageData?.totalPages ?? (content.length > 0 ? 1 : 0));
      setTotalElements(pageData?.totalElements ?? content.length);
    } catch (err) {
      console.error('Error fetching saved jobs:', err);
      setError(err.response?.data?.errorMessage || err.response?.data?.message || 'Failed to load saved jobs. Please try again.');
      setJobs([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setIsLoading(false);
    }
  }, [pageNumber, pageSize, sortBy, sortDir]);

  useEffect(() => {
    if (isAuthenticated && isJobSeeker) {
      fetchSavedJobs();
    }
  }, [isAuthenticated, isJobSeeker, fetchSavedJobs]);

  const formatSalary = (min, max, currency = 'USD', period = 'year') => {
    if (min == null && max == null) return 'Competitive salary';
    const symbol = currency === 'USD' ? '$' : `${currency} `;
    const formatValue = (val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`);
    const suffix = period && period !== 'year' ? `/${period}` : '/yr';

    if (min != null && max != null) {
      return `${symbol}${formatValue(Number(min))} – ${symbol}${formatValue(Number(max))}${suffix}`;
    }
    const single = min ?? max;
    return `${symbol}${formatValue(Number(single))}${suffix}`;
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const diffInHours = Math.max(0, Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60)));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDeadline = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return null;
    const isExpired = date.getTime() < Date.now();
    return {
      label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      isExpired,
    };
  };

  const handleUnsave = async (job) => {
    setRemovingJobId(job.id);
    const result = await unsaveJob(job.id);
    setRemovingJobId(null);

    if (result.success) {
      showNotification(`Removed "${job.title}" from saved jobs.`, 'success');
      if (jobs.length === 1 && pageNumber > 0) {
        setPageNumber((current) => current - 1);
      } else {
        fetchSavedJobs();
      }
    } else {
      showNotification(result.error || 'Failed to remove saved job.', 'error');
    }
  };

  const handleQuickApply = (job) => {
    setJobToApply(job);
  };

  const confirmQuickApply = async (coverLetter) => {
    if (!jobToApply) return;
    const targetJob = jobToApply;
    setApplyingJobId(targetJob.id);
    const result = await applyForJob(targetJob, coverLetter);
    setApplyingJobId(null);
    setJobToApply(null);

    if (result.success) {
      showNotification(`Application submitted for "${targetJob.title}"!`, 'success');
    } else if (result.requiresProfile) {
      showNotification(result.error, 'error', { to: '/profile', label: 'Complete Profile' });
    } else {
      showNotification(result.error || 'Failed to submit application.', 'error');
    }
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
                ? 'You need to be logged in to view your saved jobs.'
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
          eyebrow="Bookmarks"
          title="Saved Jobs"
          description="Review, sort, and apply to the opportunities you have bookmarked."
          actions={
            <div className="card flex items-center gap-3 px-4 py-2.5">
              <Heart className="h-4 w-4 fill-primary-600 text-primary-600 dark:fill-primary-400 dark:text-primary-400" aria-hidden="true" />
              <div className="text-sm">
                <span className="tabular font-bold text-slate-900 dark:text-white">
                  {Math.max(totalElements, totalSavedJobs)}
                </span>{' '}
                <span className="text-slate-500 dark:text-slate-400">total saved</span>
              </div>
            </div>
          }
        />

        {notification && (
          <div className="mb-6">
            <AlertBanner
              variant={notification.type === 'error' ? 'error' : 'success'}
              message={
                <span className="flex flex-wrap items-center gap-2">
                  <span>{notification.message}</span>
                  {notification.action && (
                    <Link to={notification.action.to} className="font-semibold underline hover:no-underline">
                      {notification.action.label}
                    </Link>
                  )}
                </span>
              }
              onDismiss={() => setNotification(null)}
            />
          </div>
        )}

        {/* Sort & Page Size Toolbar */}
        <div className="card mb-6 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="saved-jobs-sort-by" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Sort
                </label>
                <select
                  id="saved-jobs-sort-by"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPageNumber(0);
                  }}
                  className="field w-auto py-2 text-sm"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
                  setPageNumber(0);
                }}
                aria-label={`Sort direction: ${sortDir === 'desc' ? 'Descending' : 'Ascending'}`}
                className="btn-secondary py-2"
                title={sortDir === 'desc' ? 'Descending' : 'Ascending'}
              >
                {sortDir === 'desc' ? (
                  <>
                    <ArrowDownWideNarrow className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    <span>Desc</span>
                  </>
                ) : (
                  <>
                    <ArrowUpNarrowWide className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    <span>Asc</span>
                  </>
                )}
              </button>
            </div>

            <p className="tabular text-sm font-medium text-slate-500 dark:text-slate-400">
              {totalElements} {totalElements === 1 ? 'saved job' : 'saved jobs'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <AlertBanner variant="error" message={error} className="flex-1" />
            <button type="button" onClick={fetchSavedJobs} className="btn-secondary shrink-0">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <ListRowSkeleton count={Math.min(pageSize, 4)} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved jobs yet"
            description="Save jobs you're interested in to easily find them later. Click the heart icon on any job listing to bookmark it."
            actionLabel="Browse jobs"
            actionTo="/jobs"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => {
                const companyLabel = job.companyName || job.company || 'Company';
                const deadlineInfo = formatDeadline(job.applicationDeadline);
                const applied = isJobApplied(job.id);
                const isJobActive = !job.status || job.status.toUpperCase() === 'ACTIVE';
                const isRemoving = removingJobId === job.id;
                const isApplying = applyingJobId === job.id;

                return (
                  <article key={job.id} className="card-interactive p-6">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <CompanyLogo src={job.companyLogo} name={companyLabel} size="md" />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <Link
                                to={`/jobs/${job.id}`}
                                className="text-lg font-bold text-slate-900 transition-colors hover:text-primary-600 sm:text-xl dark:text-white dark:hover:text-primary-400"
                              >
                                {job.title}
                              </Link>
                              {job.status && <StatusBadge status={job.status} />}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleUnsave(job)}
                              disabled={isRemoving}
                              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                              title="Remove from saved jobs"
                              aria-label={`Remove ${job.title} from saved jobs`}
                            >
                              {isRemoving ? (
                                <Loader2 className="h-4 w-4 animate-spin text-red-500" aria-hidden="true" />
                              ) : (
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                            <span className="font-semibold text-primary-600 dark:text-primary-400">
                              {companyLabel}
                            </span>
                            {job.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                {job.location}
                              </span>
                            )}
                            {job.jobType && (
                              <span className="inline-flex items-center gap-1">
                                <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                {job.jobType}
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {job.workType && <StatusBadge status={job.workType} label={job.workType} />}
                            {job.category && <span className="chip-primary">{job.category}</span>}
                            {job.experienceLevel && <span className="chip-neutral">{job.experienceLevel}</span>}
                            {job.featured && (
                              <span className="chip-warning">
                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                Featured
                              </span>
                            )}
                            {job.urgent && (
                              <span className="chip-danger">
                                <Flame className="h-3 w-3" aria-hidden="true" />
                                Urgent
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              Posted {getTimeAgo(job.postedDate)}
                            </span>
                            {deadlineInfo && (
                              <span
                                className={`inline-flex items-center gap-1 ${
                                  deadlineInfo.isExpired ? 'font-semibold text-red-600 dark:text-red-400' : ''
                                }`}
                              >
                                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                {deadlineInfo.isExpired
                                  ? `Closed ${deadlineInfo.label}`
                                  : `Apply by ${deadlineInfo.label}`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center lg:min-w-[200px] lg:flex-col lg:items-end lg:border-t-0 lg:pt-0 dark:border-slate-800">
                        <div className="lg:text-right">
                          <div className="tabular text-lg font-extrabold text-slate-900 dark:text-white">
                            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
                          </div>
                          {typeof job.applicationsCount === 'number' && (
                            <div className="tabular mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {job.applicationsCount} {job.applicationsCount === 1 ? 'applicant' : 'applicants'}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row lg:w-full lg:flex-col">
                          <button
                            type="button"
                            onClick={() => handleQuickApply(job)}
                            disabled={applied || !isJobActive || isApplying}
                            className={
                              applied
                                ? 'btn bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : !isJobActive
                                  ? 'btn bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                  : 'btn-primary'
                            }
                          >
                            {isApplying ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                Applying...
                              </>
                            ) : applied ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                Applied
                              </>
                            ) : !isJobActive ? (
                              'Position Closed'
                            ) : (
                              'Quick Apply'
                            )}
                          </button>
                          <Link to={`/jobs/${job.id}`} className="btn-secondary">
                            View details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination
              page={pageNumber}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={pageSize}
              onPageChange={setPageNumber}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageNumber(0);
              }}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              itemLabel="saved jobs"
            />
          </>
        )}
      </div>

      <ApplyJobModal
        isOpen={Boolean(jobToApply)}
        onClose={() => setJobToApply(null)}
        onSubmit={confirmQuickApply}
        job={jobToApply}
        isSubmitting={Boolean(jobToApply && applyingJobId === jobToApply.id)}
      />
    </div>
  );
};

export default SavedJobs;
