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
  Heart,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useAuth } from '../context/AuthContext';
import ApplyJobModal from '../components/ApplyJobModal';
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
      return `${symbol}${formatValue(Number(min))} - ${symbol}${formatValue(Number(max))}${suffix}`;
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

  const getStatusBadgeClasses = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50';
      case 'CLOSED':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50';
      default:
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50';
    }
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
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isJobSeeker) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-12 relative">
        <div className="text-center">
          <div className="text-6xl mb-6">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {!isAuthenticated ? 'Please Log In' : 'Access Denied'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {!isAuthenticated
              ? 'You need to be logged in to view your saved jobs.'
              : 'This page is only available for job seekers.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const startItem = totalElements === 0 ? 0 : pageNumber * pageSize + 1;
  const endItem = Math.min((pageNumber + 1) * pageSize, totalElements);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 relative">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-purple-200/30 to-primary-200/30 dark:from-purple-900/20 dark:to-primary-900/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-gradient-to-tl from-blue-200/30 to-purple-200/30 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100/80 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-semibold mb-3">
              <Bookmark className="w-3.5 h-3.5" />
              Job Seeker Bookmarks
            </div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-primary-600 via-purple-600 to-primary-800 bg-clip-text text-transparent mb-2">
              Saved Jobs
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Review, sort, and apply to the opportunities you have bookmarked
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl px-6 py-4 shadow-sm border border-white/40 dark:border-gray-700/50">
            <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.max(totalElements, totalSavedJobs)}
              </div>
              <div className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Total Saved
              </div>
            </div>
          </div>
        </div>

        {/* Toast / Inline Notification */}
        {notification && (
          <div
            role="status"
            className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 shadow-sm backdrop-blur-lg transition-all ${
              notification.type === 'error'
                ? 'bg-red-50/90 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300'
                : 'bg-emerald-50/90 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300'
            }`}
          >
            <span className="font-medium text-sm">{notification.message}</span>
            {notification.action && (
              <Link
                to={notification.action.to}
                className="text-sm font-semibold underline hover:no-underline"
              >
                {notification.action.label}
              </Link>
            )}
          </div>
        )}

        {/* Sort & Page Size Toolbar */}
        <div className="mb-6 bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-2xl shadow-md border border-white/40 dark:border-gray-700/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Sort & Page Size Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="saved-jobs-sort-by" className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <ArrowDownUp className="w-4 h-4 text-gray-500" />
                  Sort
                </label>
                <select
                  id="saved-jobs-sort-by"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPageNumber(0);
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                title={sortDir === 'desc' ? 'Descending (click to switch to Ascending)' : 'Ascending (click to switch to Descending)'}
              >
                {sortDir === 'desc' ? (
                  <>
                    <ArrowDownWideNarrow className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    <span>Desc</span>
                  </>
                ) : (
                  <>
                    <ArrowUpNarrowWide className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    <span>Asc</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <label htmlFor="saved-jobs-page-size" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Per page
                </label>
                <select
                  id="saved-jobs-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPageNumber(0);
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {totalElements} {totalElements === 1 ? 'saved job' : 'saved jobs'}
            </p>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5 text-red-700 dark:text-red-300">
            <span className="font-medium">{error}</span>
            <button
              type="button"
              onClick={fetchSavedJobs}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors self-start sm:self-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6" aria-busy="true" aria-label="Loading saved jobs">
            {Array.from({ length: Math.min(pageSize, 3) }).map((_, index) => (
              <div
                key={index}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-3xl shadow-md border border-white/30 dark:border-gray-700/30 p-8 animate-pulse"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div className="flex items-start gap-5 flex-1">
                    <div className="w-16 h-16 rounded-2xl bg-gray-200 dark:bg-gray-700 shrink-0" />
                    <div className="flex-1 space-y-3">
                      <div className="h-6 w-2/3 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                      <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                      <div className="flex gap-2">
                        <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
                        <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
                        <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
                      </div>
                    </div>
                  </div>
                  <div className="w-40 space-y-3">
                    <div className="h-7 w-full bg-gray-200 dark:bg-gray-700 rounded-lg" />
                    <div className="h-10 w-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          /* Empty State */
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 dark:border-gray-700/20 p-12 text-center">
            <div className="text-6xl mb-6">💾</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No Saved Jobs Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Save jobs you're interested in to easily find them later. Click the heart icon on any job listing to save it.
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
            >
              Browse Jobs
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        ) : (
          <>
            {/* Saved Job Cards */}
            <div className="grid grid-cols-1 gap-6">
              {jobs.map((job) => {
                const companyLabel = job.companyName || job.company || 'Company';
                const deadlineInfo = formatDeadline(job.applicationDeadline);
                const applied = isJobApplied(job.id);
                const isJobActive = !job.status || job.status.toUpperCase() === 'ACTIVE';
                const isRemoving = removingJobId === job.id;
                const isApplying = applyingJobId === job.id;

                return (
                  <div
                    key={job.id}
                    className="bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-3xl shadow-lg border border-white/40 dark:border-gray-700/40 p-6 sm:p-8 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-4 sm:gap-6">
                          <div className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-2xl w-16 h-16 flex items-center justify-center shrink-0 border border-gray-200/60 dark:border-gray-600/40">
                            {job.companyLogo ? (
                              <img
                                src={job.companyLogo}
                                alt={`${companyLabel} logo`}
                                className="w-12 h-12 object-contain"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  if (e.target.nextSibling) {
                                    e.target.nextSibling.style.display = 'flex';
                                  }
                                }}
                              />
                            ) : null}
                            <div
                              className={`text-2xl font-bold text-primary-600 dark:text-primary-400 w-12 h-12 items-center justify-center ${
                                job.companyLogo ? 'hidden' : 'flex'
                              }`}
                            >
                              {companyLabel.charAt(0)}
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <Link
                                  to={`/jobs/${job.id}`}
                                  className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                >
                                  {job.title}
                                </Link>
                                {job.status && (
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusBadgeClasses(
                                      job.status
                                    )}`}
                                  >
                                    {job.status}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleUnsave(job)}
                                disabled={isRemoving}
                                className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                                title="Remove from saved jobs"
                                aria-label={`Remove ${job.title} from saved jobs`}
                              >
                                {isRemoving ? (
                                  <div className="w-5 h-5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <Trash2 className="w-5 h-5" />
                                )}
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center text-gray-600 dark:text-gray-400 gap-x-4 gap-y-1.5 mb-4 text-sm sm:text-base">
                              <span className="font-semibold text-primary-600 dark:text-primary-400">
                                {companyLabel}
                              </span>
                              {job.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4 text-gray-400" />
                                  {job.location}
                                </span>
                              )}
                              {job.jobType && (
                                <span className="flex items-center gap-1">
                                  <Briefcase className="w-4 h-4 text-gray-400" />
                                  {job.jobType}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-2 mb-4">
                              {job.workType && (
                                <span
                                  className={`px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${
                                    job.workType === 'Remote'
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                      : job.workType === 'Hybrid'
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                  }`}
                                >
                                  {job.workType}
                                </span>
                              )}
                              {job.category && (
                                <span className="bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                  {job.category}
                                </span>
                              )}
                              {job.experienceLevel && (
                                <span className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                  {job.experienceLevel}
                                </span>
                              )}
                              {job.featured && (
                                <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Featured
                                </span>
                              )}
                              {job.urgent && (
                                <span className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                  🔥 Urgent
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                Posted {getTimeAgo(job.postedDate)}
                              </span>
                              {deadlineInfo && (
                                <span
                                  className={`inline-flex items-center gap-1 ${
                                    deadlineInfo.isExpired ? 'text-rose-600 dark:text-rose-400 font-medium' : ''
                                  }`}
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                  {deadlineInfo.isExpired
                                    ? `Closed ${deadlineInfo.label}`
                                    : `Apply by ${deadlineInfo.label}`}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:ml-6 lg:min-w-[200px] flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 pt-4 lg:pt-0 border-gray-100 dark:border-gray-700/60">
                        <div className="text-left sm:text-left lg:text-right">
                          <div className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
                          </div>
                          {typeof job.applicationsCount === 'number' && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              {job.applicationsCount} {job.applicationsCount === 1 ? 'applicant' : 'applicants'}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto lg:w-full">
                          <button
                            type="button"
                            onClick={() => handleQuickApply(job)}
                            disabled={applied || !isJobActive || isApplying}
                            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                              applied
                                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 cursor-not-allowed'
                                : !isJobActive
                                ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary-600 to-purple-600 text-white hover:from-primary-700 hover:to-purple-700 shadow-sm'
                            }`}
                          >
                            {isApplying ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Applying...
                              </>
                            ) : applied ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Applied
                              </>
                            ) : !isJobActive ? (
                              'Position Closed'
                            ) : (
                              'Quick Apply'
                            )}
                          </button>
                          <Link
                            to={`/jobs/${job.id}`}
                            className="px-5 py-2.5 border-2 border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors font-semibold text-sm text-center"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            {totalPages > 0 && (
              <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/40 bg-white/85 px-6 py-4 shadow-md backdrop-blur-lg sm:flex-row sm:items-center sm:justify-between dark:border-gray-700/50 dark:bg-gray-800/85">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> to{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> of{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{totalElements}</span> saved jobs
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPageNumber(0)}
                    disabled={pageNumber === 0}
                    aria-label="First page"
                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    First
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageNumber((current) => current - 1)}
                    disabled={pageNumber === 0}
                    aria-label="Previous page"
                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Page {pageNumber + 1} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPageNumber((current) => current + 1)}
                    disabled={pageNumber >= totalPages - 1}
                    aria-label="Next page"
                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageNumber(totalPages - 1)}
                    disabled={pageNumber >= totalPages - 1}
                    aria-label="Last page"
                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Last
                  </button>
                </div>
              </div>
            )}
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
