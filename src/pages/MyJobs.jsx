import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BriefcaseBusiness,
  Clock,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJobsData } from '../contexts/JobsDataContext';
import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';
import CompanyLogo from '../components/CompanyLogo';
import PageHeader from '../components/ui/PageHeader';
import AlertBanner from '../components/ui/AlertBanner';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/Skeletons';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'DRAFT', label: 'Draft' },
];

const getStatusSelectClasses = (status) => {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300';
    case 'CLOSED':
      return 'border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300';
    default:
      return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
  }
};

const MyJobs = () => {
  const { isEmployer, isAuthenticated } = useAuth();
  const { forceRefresh } = useJobsData();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingJobId, setUpdatingJobId] = useState(null);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [companyInfo, setCompanyInfo] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('postedDate');
  const [sortDir, setSortDir] = useState('desc');
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_JOBS, {
        params: {
          page: pageNumber,
          size: pageSize,
          sort: `${sortBy},${sortDir}`,
          ...(statusFilter ? { status: statusFilter } : {}),
        },
      });
      const pageData = response.data;
      const jobsData = Array.isArray(pageData?.content)
        ? pageData.content
        : Array.isArray(pageData)
          ? pageData
          : [];

      setJobs(jobsData);
      setTotalPages(pageData?.totalPages ?? (jobsData.length > 0 ? 1 : 0));
      setTotalElements(pageData?.totalElements ?? jobsData.length);

      if (jobsData.length > 0) {
        setCompanyInfo({
          id: jobsData[0].companyId,
          name: jobsData[0].companyName,
          logo: jobsData[0].companyLogo,
        });
      } else {
        setCompanyInfo(null);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError(err.response?.data?.message || 'Failed to fetch jobs');
      setJobs([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setIsLoading(false);
    }
  }, [pageNumber, pageSize, sortBy, sortDir, statusFilter]);

  useEffect(() => {
    if (isAuthenticated && isEmployer) {
      fetchJobs();
    }
  }, [isAuthenticated, isEmployer, fetchJobs]);

  const handleStatusChange = (jobId, newStatus) => {
    setPendingStatusChange({ jobId, newStatus });
    setShowConfirmModal(true);
  };

  const confirmStatusChange = async () => {
    if (!pendingStatusChange) return;
    const { jobId, newStatus } = pendingStatusChange;

    try {
      setUpdatingJobId(jobId);
      setError('');
      setSuccess('');
      setShowConfirmModal(false);

      const response = await httpClient.patch(API_ENDPOINTS.UPDATE_JOB_STATUS(jobId), {
        status: newStatus,
      });
      const updatedJob = response.data?.data ?? response.data;

      setJobs(jobs.map(job => (job.id === jobId ? updatedJob : job)));
      await Promise.all([forceRefresh(), fetchJobs()]);

      setSuccess(`Job status updated to ${newStatus}`);
      setTimeout(() => setSuccess(''), 3000);
      setPendingStatusChange(null);
    } catch (err) {
      console.error('Error updating job status:', err);
      setError(err.response?.data?.message || 'Failed to update job status');
    } finally {
      setUpdatingJobId(null);
    }
  };

  const cancelStatusChange = () => {
    setShowConfirmModal(false);
    setPendingStatusChange(null);
  };

  const confirmDeleteJob = async () => {
    if (!jobToDelete) return;

    try {
      setDeletingJobId(jobToDelete.id);
      setError('');
      setSuccess('');
      await httpClient.delete(API_ENDPOINTS.DELETE_JOB(jobToDelete.id));

      await forceRefresh();
      if (jobs.length === 1 && pageNumber > 0) {
        setPageNumber((currentPage) => currentPage - 1);
      } else {
        await fetchJobs();
      }

      setSuccess(`"${jobToDelete.title}" was deleted successfully.`);
      setJobToDelete(null);
    } catch (err) {
      console.error('Error deleting job:', err);
      setError(err.response?.data?.message || 'Failed to delete job');
    } finally {
      setDeletingJobId(null);
    }
  };

  const formatSalary = (min, max, currency = 'USD') => {
    if (min == null && max == null) return 'Not specified';
    const symbol = currency === 'USD' ? '$' : `${currency} `;
    const fmt = (val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`);
    if (min != null && max != null) {
      return `${symbol}${fmt(Number(min))} – ${symbol}${fmt(Number(max))}`;
    }
    return `${symbol}${fmt(Number(min ?? max))}`;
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

  if (!isAuthenticated || !isEmployer) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={ShieldAlert}
            title="Access denied"
            description="You must be logged in as an employer to view this page."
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
          eyebrow="Employer Workspace"
          title="My Posted Jobs"
          description="Manage your job postings, track applicants, and update listing status."
          actions={
            <Link to="/post-job" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post new job
            </Link>
          }
        />

        {/* Company Info */}
        {companyInfo && (
          <div className="card mb-6 flex items-center gap-4 p-4 sm:p-5">
            <CompanyLogo src={companyInfo.logo} name={companyInfo.name} size="md" />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                {companyInfo.name}
              </h2>
              <p className="tabular text-sm text-slate-500 dark:text-slate-400">
                {totalElements} {totalElements === 1 ? 'job' : 'jobs'} {statusFilter ? `(${statusFilter.toLowerCase()})` : 'posted'}
              </p>
            </div>
          </div>
        )}

        <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} className="mb-4" />
        <AlertBanner variant="error" message={error} onDismiss={() => setError('')} className="mb-4" />

        {/* Filter & Sorting Toolbar */}
        <div className="card mb-6 space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="segmented" role="group" aria-label="Filter jobs by status">
              {STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter.value;
                return (
                  <button
                    key={filter.value || 'ALL'}
                    type="button"
                    onClick={() => {
                      setStatusFilter(filter.value);
                      setPageNumber(0);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <p className="tabular text-sm font-medium text-slate-500 dark:text-slate-400">
              {totalElements} {totalElements === 1 ? 'job' : 'jobs'} total
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <label htmlFor="jobs-sort-by" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                Sort
              </label>
              <select
                id="jobs-sort-by"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setPageNumber(0);
                }}
                className="field w-auto py-2 text-sm"
              >
                <option value="postedDate">Posted date</option>
                <option value="title">Job title</option>
                <option value="applicationsCount">Applicants</option>
                <option value="status">Status</option>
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
        </div>

        {/* Table / Loading / Empty */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={7} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={BriefcaseBusiness}
            title="No jobs posted yet"
            description="Start by posting your first job to attract talented candidates."
            actionLabel="Post a job"
            actionTo="/post-job"
          />
        ) : (
          <>
            <div className="table-shell">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="table-head">
                    <tr>
                      <th className="px-5 py-3.5">Job Title</th>
                      <th className="px-4 py-3.5">Location</th>
                      <th className="px-4 py-3.5">Work &amp; Level</th>
                      <th className="px-4 py-3.5">Salary</th>
                      <th className="px-4 py-3.5">Applicants</th>
                      <th className="px-4 py-3.5">Posted</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id} className="table-row relative">
                        <td className="min-w-[200px] px-5 py-4">
                          <Link
                            to={`/jobs/${job.id}`}
                            className="line-clamp-1 text-sm font-bold text-slate-900 transition-colors hover:text-primary-600 dark:text-white dark:hover:text-primary-400"
                          >
                            {job.title}
                          </Link>
                          <p className="mt-0.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                            {[job.category, job.jobType].filter(Boolean).join(' · ')}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span>{job.location}</span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="flex flex-col gap-1">
                            {job.workType && <StatusBadge status={job.workType} label={job.workType} className="w-fit" />}
                            {job.experienceLevel && <span className="chip-neutral w-fit">{job.experienceLevel}</span>}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="tabular text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                          </div>
                          {job.salaryPeriod && (
                            <div className="text-xs text-slate-500 dark:text-slate-400">per {job.salaryPeriod}</div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <Link
                            to={`/job-applicants/${job.id}`}
                            className="chip-primary tabular transition-colors hover:bg-primary-100 dark:hover:bg-primary-900/60"
                            title="View Applicants"
                          >
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{job.applicationsCount || 0}</span>
                          </Link>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="tabular inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            <span>{getTimeAgo(job.postedDate)}</span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <select
                            aria-label={`Change status for ${job.title}`}
                            value={job.status}
                            disabled={updatingJobId === job.id}
                            onChange={(e) => handleStatusChange(job.id, e.target.value)}
                            className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-semibold outline-none transition-colors disabled:opacity-50 ${getStatusSelectClasses(job.status)}`}
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="CLOSED">Closed</option>
                            <option value="DRAFT">Draft</option>
                          </select>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              to={`/job-applicants/${job.id}`}
                              className="btn-primary px-3 py-1.5 text-xs"
                              title="View Applicants"
                            >
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Applicants</span>
                            </Link>
                            <Link
                              to={`/jobs/${job.id}`}
                              className="btn-secondary p-2"
                              title="View Job Details"
                              aria-label={`View ${job.title}`}
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link
                              to={`/employer/jobs/${job.id}/edit`}
                              className="btn-secondary p-2"
                              title="Edit Job"
                              aria-label={`Edit ${job.title}`}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setJobToDelete(job)}
                              disabled={deletingJobId === job.id || updatingJobId === job.id}
                              className="btn-danger-outline p-2"
                              title="Delete Job"
                              aria-label={`Delete ${job.title}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>

                        {(updatingJobId === job.id || deletingJobId === job.id) && (
                          <td colSpan="8" className="absolute inset-0 bg-white/80 backdrop-blur-xs dark:bg-slate-900/80">
                            <div className="flex h-full items-center justify-center">
                              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                                <Loader2 className="h-4 w-4 animate-spin text-primary-600" aria-hidden="true" />
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                  {deletingJobId === job.id ? 'Deleting...' : 'Updating...'}
                                </span>
                              </div>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
              pageSizeOptions={[5, 10, 25, 50]}
              itemLabel="jobs"
            />
          </>
        )}

        {/* Delete Confirmation Modal */}
        {jobToDelete && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
            <div className="animate-fade-in absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => !deletingJobId && setJobToDelete(null)} aria-hidden="true" />
            <div className="animate-scale-in card relative w-full max-w-md p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete job posting?</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Delete <span className="font-semibold text-slate-900 dark:text-white">{jobToDelete.title}</span>? This cannot be undone.
              </p>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setJobToDelete(null)}
                  disabled={deletingJobId === jobToDelete.id}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteJob}
                  disabled={deletingJobId === jobToDelete.id}
                  className="btn-danger"
                >
                  {deletingJobId === jobToDelete.id ? 'Deleting...' : 'Delete job'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Confirmation Modal */}
        {showConfirmModal && pendingStatusChange && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
            <div className="animate-fade-in absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={cancelStatusChange} aria-hidden="true" />
            <div className="animate-scale-in card relative w-full max-w-md p-6 shadow-2xl">
              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Confirm status change</h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    Change this job status to <StatusBadge status={pendingStatusChange.newStatus} />?
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {pendingStatusChange.newStatus === 'CLOSED'
                      ? 'Closing this job will stop accepting new applications.'
                      : pendingStatusChange.newStatus === 'DRAFT'
                        ? 'Setting to draft will hide this job from job seekers.'
                        : 'Activating this job will make it visible to job seekers.'}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={cancelStatusChange} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmStatusChange}
                  className={
                    pendingStatusChange.newStatus === 'CLOSED'
                      ? 'btn-danger'
                      : 'btn-primary'
                  }
                >
                  Yes, change status
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyJobs;
