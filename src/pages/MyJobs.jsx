import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownUp,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Clock,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJobsData } from '../contexts/JobsDataContext';
import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'DRAFT', label: 'Draft' },
];

const getStatusSelectClasses = (status) => {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/60';
    case 'CLOSED':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800/60';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/60';
  }
};

const getWorkTypeBadgeClasses = (workType) => {
  switch (workType) {
    case 'Remote':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
    case 'Hybrid':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-700/70 dark:text-slate-300';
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

      // Extract company info from the current page (all jobs belong to the same company).
      if (jobsData.length > 0) {
        setCompanyInfo({
          id: jobsData[0].companyId,
          name: jobsData[0].companyName,
          logo: jobsData[0].companyLogo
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
    // Show confirmation modal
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
        status: newStatus
      });
      const updatedJob = response.data?.data ?? response.data;

      // Update the job in the local state
      setJobs(jobs.map(job =>
        job.id === jobId ? updatedJob : job
      ));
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
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  if (!isAuthenticated || !isEmployer) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            You must be logged in as an employer to view this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-primary-600 via-purple-600 to-primary-800 dark:from-primary-400 dark:via-purple-400 dark:to-primary-300 bg-clip-text text-transparent">
              My Posted Jobs
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1.5">
              Manage your job postings, track applicants, and update listing status
            </p>
          </div>
          <Link
            to="/employer/post-job"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-semibold shadow-md transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Post New Job
          </Link>
        </div>

        {/* Company Info */}
        {companyInfo && (
          <div className="mb-6 bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-2xl border border-white/40 dark:border-gray-700/50 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md overflow-hidden">
                {companyInfo.logo ? (
                  <img
                    src={companyInfo.logo}
                    alt={companyInfo.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-white">
                    {companyInfo.name?.charAt(0) || 'C'}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white truncate">
                  {companyInfo.name}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Company Jobs Dashboard • {totalElements} {totalElements === 1 ? 'Job' : 'Jobs'} {statusFilter ? `(${statusFilter.toLowerCase()})` : 'Posted'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-400">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Filter, Sorting and Pagination Controls */}
        <div className="mb-6 bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-2xl border border-white/40 dark:border-gray-700/50 shadow-md p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jobs by status">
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
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700/70 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {totalElements} {totalElements === 1 ? 'job' : 'jobs'} total
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-700/60">
            <div className="flex items-center gap-2">
              <label htmlFor="jobs-sort-by" className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <ArrowDownUp className="w-4 h-4 text-gray-500" />
                Sort
              </label>
              <select
                id="jobs-sort-by"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setPageNumber(0);
                }}
                className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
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
              <label htmlFor="jobs-page-size" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Per page</label>
              <select
                id="jobs-page-size"
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPageNumber(0);
                }}
                className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : jobs.length === 0 ? (
          /* Empty State */
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
            <div className="max-w-md mx-auto">
              <svg
                className="mx-auto h-24 w-24 text-gray-400 dark:text-gray-600 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No jobs posted yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start by posting your first job to attract talented candidates.
              </p>
              <Link
                to="/employer/post-job"
                className="inline-block bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 shadow-lg"
              >
                Post a Job
              </Link>
            </div>
          </div>
        ) : (
          /* Jobs Table */
          <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg rounded-2xl border border-white/40 dark:border-gray-700/50 shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-primary-600 to-purple-600 text-white">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Job Title
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Work & Level
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Salary
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Applicants
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Posted
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/80 dark:divide-gray-700/70">
                  {jobs.map((job) => (
                    <tr
                      key={job.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors relative"
                    >
                      {/* Job Title */}
                      <td className="px-5 py-4 min-w-[200px]">
                        <div className="min-w-0">
                          <Link
                            to={`/jobs/${job.id}`}
                            className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1"
                          >
                            {job.title}
                          </Link>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 whitespace-nowrap">
                            {[job.category, job.jobType].filter(Boolean).join(' • ')}
                          </p>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-300">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{job.location}</span>
                        </div>
                      </td>

                      {/* Work & Level */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          {job.workType && (
                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-medium w-fit ${getWorkTypeBadgeClasses(job.workType)}`}>
                              {job.workType}
                            </span>
                          )}
                          {job.experienceLevel && (
                            <span className="px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs rounded-full font-medium w-fit">
                              {job.experienceLevel}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Salary */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                          {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                        </div>
                        {job.salaryPeriod && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            per {job.salaryPeriod}
                          </div>
                        )}
                      </td>

                      {/* Applicants */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Link
                          to={`/job-applicants/${job.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors text-sm font-bold"
                          title="View Applicants"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>{job.applicationsCount || 0}</span>
                        </Link>
                      </td>

                      {/* Posted */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>{getTimeAgo(job.postedDate)}</span>
                        </div>
                      </td>

                      {/* Status Selector */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <select
                          aria-label={`Change status for ${job.title}`}
                          value={job.status}
                          disabled={updatingJobId === job.id}
                          onChange={(e) => handleStatusChange(job.id, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold outline-none cursor-pointer transition-colors disabled:opacity-50 ${getStatusSelectClasses(job.status)}`}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="CLOSED">Closed</option>
                          <option value="DRAFT">Draft</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            to={`/job-applicants/${job.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm"
                            title="View Applicants"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Applicants</span>
                          </Link>
                          <Link
                            to={`/jobs/${job.id}`}
                            className="p-2 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                            title="View Job Details"
                            aria-label={`View ${job.title}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/employer/jobs/${job.id}/edit`}
                            className="p-2 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                            title="Edit Job"
                            aria-label={`Edit ${job.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setJobToDelete(job)}
                            disabled={deletingJobId === job.id || updatingJobId === job.id}
                            className="p-2 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                            title="Delete Job"
                            aria-label={`Delete ${job.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                      {/* Loading Overlay for Row */}
                      {(updatingJobId === job.id || deletingJobId === job.id) && (
                        <td colSpan="8" className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                          <div className="flex items-center justify-center h-full">
                            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-lg">
                              <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{deletingJobId === job.id ? 'Deleting...' : 'Updating...'}</span>
                            </div>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 0 && (
              <div className="flex flex-col gap-4 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700 dark:bg-gray-700/50">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing <span className="font-semibold text-gray-900 dark:text-white">{pageNumber * pageSize + 1}</span> to{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{Math.min((pageNumber + 1) * pageSize, totalElements)}</span> of{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{totalElements}</span> jobs
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPageNumber(0)}
                    disabled={pageNumber === 0}
                    aria-label="First page"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    First
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageNumber((currentPage) => currentPage - 1)}
                    disabled={pageNumber === 0}
                    aria-label="Previous page"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Previous
                  </button>
                  <span className="px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Page {pageNumber + 1} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPageNumber((currentPage) => currentPage + 1)}
                    disabled={pageNumber >= totalPages - 1}
                    aria-label="Next page"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageNumber(totalPages - 1)}
                    disabled={pageNumber >= totalPages - 1}
                    aria-label="Last page"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Last
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {jobToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete job posting?</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Delete <span className="font-semibold text-gray-900 dark:text-white">{jobToDelete.title}</span>? This cannot be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setJobToDelete(null)}
                  disabled={deletingJobId === jobToDelete.id}
                  className="flex-1 rounded-lg border-2 border-gray-300 px-4 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteJob}
                  disabled={deletingJobId === jobToDelete.id}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingJobId === jobToDelete.id ? 'Deleting...' : 'Delete Job'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Confirmation Modal */}
        {showConfirmModal && pendingStatusChange && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-700">
              <div className="mb-4">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-yellow-100 dark:bg-yellow-900/30 rounded-full mb-4">
                  <svg
                    className="w-6 h-6 text-yellow-600 dark:text-yellow-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white text-center mb-2">
                  Confirm Status Change
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  Are you sure you want to change this job status to{' '}
                  <span className={`font-bold ${
                    pendingStatusChange.newStatus === 'ACTIVE' ? 'text-green-600 dark:text-green-400' :
                    pendingStatusChange.newStatus === 'CLOSED' ? 'text-red-600 dark:text-red-400' :
                    'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {pendingStatusChange.newStatus}
                  </span>
                  ?
                </p>
                {pendingStatusChange.newStatus === 'CLOSED' && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 italic">
                    Closing this job will stop accepting new applications.
                  </p>
                )}
                {pendingStatusChange.newStatus === 'DRAFT' && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 italic">
                    Setting to draft will hide this job from job seekers.
                  </p>
                )}
                {pendingStatusChange.newStatus === 'ACTIVE' && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 italic">
                    Activating this job will make it visible to job seekers.
                  </p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={cancelStatusChange}
                  className="flex-1 px-4 py-2.5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmStatusChange}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl text-white ${
                    pendingStatusChange.newStatus === 'ACTIVE' ? 'bg-green-600 hover:bg-green-700' :
                    pendingStatusChange.newStatus === 'CLOSED' ? 'bg-red-600 hover:bg-red-700' :
                    'bg-yellow-600 hover:bg-yellow-700'
                  }`}
                >
                  Yes, Change Status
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
