import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowDownUp,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  StickyNote,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJobsData } from '../contexts/JobsDataContext';
import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';
import * as jobApplicationService from '../services/jobApplicationService';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWED', label: 'Reviewed' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEWED', label: 'Interviewed' },
  { value: 'OFFERED', label: 'Offered' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
];

const EMPLOYER_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWED', label: 'Reviewed' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEWED', label: 'Interviewed' },
  { value: 'OFFERED', label: 'Offered' },
  { value: 'REJECTED', label: 'Rejected' },
];

const SORT_OPTIONS = [
  { value: 'appliedAt', label: 'Applied Date' },
  { value: 'updatedAt', label: 'Last Updated' },
  { value: 'status', label: 'Status' },
  { value: 'user.name', label: 'Applicant Name' },
];

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const JobApplicants = () => {
  const { jobId } = useParams();
  const { getJobById } = useJobsData();
  const { isEmployer, isAuthenticated, isLoading: authLoading } = useAuth();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [jobLoading, setJobLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState(null);

  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('appliedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [downloadingResumeId, setDownloadingResumeId] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profilePictureUrl, setProfilePictureUrl] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type });
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showProfileModal || showContactModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showProfileModal, showContactModal]);

  // Fetch job metadata (context first, fallback to employer job endpoint)
  useEffect(() => {
    let active = true;
    const loadJob = async () => {
      if (!jobId || !isAuthenticated || !isEmployer) {
        if (active) setJobLoading(false);
        return;
      }

      setJobLoading(true);
      const cachedJob = getJobById(jobId);
      if (cachedJob) {
        if (active) {
          setJob(cachedJob);
          setJobLoading(false);
        }
        return;
      }

      try {
        const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_JOB_BY_ID(jobId));
        if (active) setJob(response.data?.data ?? response.data);
      } catch (err) {
        console.error('Error loading employer job:', err);
        if (active) setJob(null);
      } finally {
        if (active) setJobLoading(false);
      }
    };

    loadJob();
    return () => {
      active = false;
    };
  }, [jobId, isAuthenticated, isEmployer, getJobById]);

  const fetchApplications = useCallback(async () => {
    if (!jobId || !isAuthenticated || !isEmployer) return;

    try {
      setLoading(true);
      setError('');
      const pageData = await jobApplicationService.getApplicationsByJob(jobId, {
        page: pageNumber,
        size: pageSize,
        sortBy,
        sortDir,
        status: statusFilter || undefined,
      });

      const content = Array.isArray(pageData?.content)
        ? pageData.content
        : Array.isArray(pageData)
          ? pageData
          : [];

      setApplications(content);
      setTotalPages(pageData?.totalPages ?? (content.length > 0 ? 1 : 0));
      setTotalElements(pageData?.totalElements ?? content.length);
    } catch (err) {
      console.error('Error loading job applications:', err);
      setError(
        err.response?.data?.errorMessage ||
          err.response?.data?.message ||
          'Failed to load applications. Please try again.'
      );
      setApplications([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [jobId, isAuthenticated, isEmployer, pageNumber, pageSize, sortBy, sortDir, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Load authenticated profile picture blob when opening contact or profile modal
  useEffect(() => {
    let active = true;
    let objectUrl = null;

    const loadPicture = async () => {
      setProfilePictureUrl(null);
      if (
        (!showProfileModal && !showContactModal) ||
        !selectedApplication?.id ||
        !selectedApplication?.hasProfilePicture
      ) {
        return;
      }

      try {
        const blob = await jobApplicationService.fetchApplicationProfilePicture(selectedApplication.id);
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setProfilePictureUrl(objectUrl);
      } catch (err) {
        console.error('Error loading applicant profile picture:', err);
      }
    };

    loadPicture();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [showProfileModal, showContactModal, selectedApplication?.id, selectedApplication?.hasProfilePicture]);

  const handleOpenProfileModal = async (application) => {
    setSelectedApplication(application);
    setNotesDraft(application.notes || '');
    setShowProfileModal(true);

    try {
      const fullDetails = await jobApplicationService.getEmployerApplicationById(application.id);
      setSelectedApplication(fullDetails);
      setNotesDraft(fullDetails.notes || '');
    } catch (err) {
      console.error('Error fetching full application details:', err);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      setUpdatingStatusId(applicationId);
      const updated = await jobApplicationService.updateApplicationStatus(applicationId, newStatus);

      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? { ...app, ...updated, status: updated?.status || newStatus } : app))
      );
      if (selectedApplication?.id === applicationId) {
        setSelectedApplication((prev) => (prev ? { ...prev, ...updated, status: updated?.status || newStatus } : prev));
      }

      showNotification('Application status updated successfully!');
    } catch (err) {
      console.error('Error updating application status:', err);
      showNotification(
        err.response?.data?.errorMessage || err.response?.data?.message || 'Failed to update application status',
        'error'
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedApplication) return;

    try {
      setSavingNotes(true);
      const trimmed = notesDraft.trim();
      const updated = await jobApplicationService.updateApplicationNotes(
        selectedApplication.id,
        trimmed || null
      );

      setApplications((prev) =>
        prev.map((app) => (app.id === selectedApplication.id ? { ...app, ...updated, notes: updated?.notes ?? (trimmed || null) } : app))
      );
      setSelectedApplication((prev) =>
        prev ? { ...prev, ...updated, notes: updated?.notes ?? (trimmed || null) } : prev
      );

      showNotification(trimmed ? 'Internal notes saved.' : 'Internal notes cleared.');
    } catch (err) {
      console.error('Error updating application notes:', err);
      showNotification(
        err.response?.data?.errorMessage || err.response?.data?.message || 'Failed to save internal notes',
        'error'
      );
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDownloadResume = async (application) => {
    if (!application?.hasResume) return;

    try {
      setDownloadingResumeId(application.id);
      const { blob, filename } = await jobApplicationService.downloadApplicationResume(application.id);
      const blobUrl = URL.createObjectURL(blob);
      const downloadName =
        filename ||
        application.resumeName ||
        `${(application.applicantName || 'Applicant').replace(/\s+/g, '_')}_Resume.pdf`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch (err) {
      console.error('Error downloading resume:', err);
      showNotification(
        err.response?.data?.errorMessage || err.response?.data?.message || 'Failed to download resume',
        'error'
      );
    } finally {
      setDownloadingResumeId(null);
    }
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

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800';
      case 'REVIEWED':
        return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
      case 'SHORTLISTED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800';
      case 'INTERVIEWED':
        return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800';
      case 'OFFERED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
      case 'WITHDRAWN':
        return 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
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

  if (!isAuthenticated || !isEmployer) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-12 relative">
        <div className="text-center">
          <div className="text-6xl mb-6">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {!isAuthenticated ? 'Please Log In' : 'Access Denied'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {!isAuthenticated
              ? 'You need to be logged in to view job applicants.'
              : 'This page is only available for employers.'}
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

  if (!jobLoading && !job && !loading && applications.length === 0 && error) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-12 relative">
        <div className="text-center">
          <div className="text-6xl mb-6">❓</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The job you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Link
            to="/employer/jobs"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Back to My Jobs
          </Link>
        </div>
      </div>
    );
  }

  const jobTitle = job?.title || applications[0]?.jobTitle || `Job #${jobId}`;
  const companyName = job?.companyName || job?.company || '';
  const startItem = totalElements === 0 ? 0 : pageNumber * pageSize + 1;
  const endItem = Math.min((pageNumber + 1) * pageSize, totalElements);

  return (
    <>
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 relative">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-purple-200/30 to-primary-200/30 dark:from-purple-900/20 dark:to-primary-900/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-gradient-to-tl from-blue-200/30 to-purple-200/30 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              to="/employer/jobs"
              className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium mb-4 inline-flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to My Jobs
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-black bg-gradient-to-r from-primary-600 via-purple-600 to-primary-800 dark:from-primary-400 dark:via-purple-400 dark:to-primary-300 bg-clip-text text-transparent mb-2">
                  Job Applicants
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  {jobTitle}
                  {companyName ? ` at ${companyName}` : ''}
                </p>
                {job && (
                  <div className="flex flex-wrap items-center text-sm text-gray-600 dark:text-gray-400 gap-x-4 gap-y-1">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                      </span>
                    )}
                    {job.jobType && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {job.jobType}
                      </span>
                    )}
                    {job.postedDate && <span>Posted {getTimeAgo(job.postedDate)}</span>}
                  </div>
                )}
              </div>
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl px-6 py-3 shadow-sm border border-white/40 dark:border-gray-700/50 text-right">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{totalElements}</div>
                <div className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {statusFilter ? `${statusFilter.toLowerCase()} applicants` : 'Total Applicants'}
                </div>
              </div>
            </div>
          </div>

          {/* Notification */}
          {notification && (
            <div
              role="status"
              className={`mb-6 p-4 rounded-2xl border ${
                notification.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300'
              }`}
            >
              {notification.message}
            </div>
          )}

          {/* Filter, Sort & Page Size Toolbar */}
          <div className="mb-6 bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-2xl shadow-md border border-white/40 dark:border-gray-700/50 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter applicants by status">
              {STATUS_FILTERS.map((item) => {
                const isActive = statusFilter === item.value;
                return (
                  <button
                    key={item.value || 'ALL'}
                    type="button"
                    onClick={() => {
                      setStatusFilter(item.value);
                      setPageNumber(0);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700/70 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-gray-700/60">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="applicants-sort-by" className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <ArrowDownUp className="w-4 h-4 text-gray-500" />
                    Sort
                  </label>
                  <select
                    id="applicants-sort-by"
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
                  <label htmlFor="applicants-page-size" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Per page
                  </label>
                  <select
                    id="applicants-page-size"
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

              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {totalElements} {totalElements === 1 ? 'application' : 'applications'}
              </span>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5 text-red-700 dark:text-red-300">
              <span className="font-medium">{error}</span>
              <button
                type="button"
                onClick={fetchApplications}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors self-start sm:self-auto"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            </div>
          )}

          {/* Loading / Empty / List */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6" aria-busy="true" aria-label="Loading applicants">
              {Array.from({ length: Math.min(pageSize, 3) }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-3xl shadow-md border border-white/30 dark:border-gray-700/30 p-6 sm:p-8 animate-pulse"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 w-1/3 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                        <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                        <div className="h-12 w-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
                      </div>
                    </div>
                    <div className="w-48 space-y-2.5">
                      <div className="h-9 w-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
                      <div className="h-9 w-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 dark:border-gray-700/20 p-12 text-center">
              <div className="text-6xl mb-6">{statusFilter ? '🔍' : '📭'}</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                {statusFilter ? `No ${statusFilter.toLowerCase()} applications` : 'No Applications Yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                {statusFilter
                  ? 'No applications match the selected status filter.'
                  : 'Applications will appear here once candidates start applying for this position.'}
              </p>
              {statusFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('');
                    setPageNumber(0);
                  }}
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
                >
                  Show All Applications
                </button>
              ) : (
                <Link
                  to={`/jobs/${jobId}`}
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
                >
                  View Job Posting
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6">
                {applications.map((application) => {
                  const isWithdrawn = application.status?.toUpperCase() === 'WITHDRAWN';
                  const isUpdating = updatingStatusId === application.id;
                  const isDownloading = downloadingResumeId === application.id;

                  return (
                    <div
                      key={application.id}
                      className="bg-white/85 dark:bg-gray-800/85 backdrop-blur-lg rounded-3xl shadow-lg border border-white/30 dark:border-gray-700/40 p-6 sm:p-8 hover:shadow-xl transition-all duration-300"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-purple-600 rounded-full flex items-center justify-center shrink-0">
                              <span className="text-white font-bold text-lg">
                                {(application.applicantName || 'A').charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2.5 mb-1">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                  {application.applicantName}
                                </h3>
                                <span
                                  className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(
                                    application.status
                                  )}`}
                                >
                                  {application.status}
                                </span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
                                {application.applicantJobTitle || 'Job Seeker'}
                                {application.applicantLocation ? ` • ${application.applicantLocation}` : ''}
                                {application.applicantExperienceLevel ? ` • ${application.applicantExperienceLevel}` : ''}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {application.applicantEmail}
                                {application.applicantMobileNumber ? ` • ${application.applicantMobileNumber}` : ''}
                              </p>
                            </div>
                          </div>

                          {application.coverLetter && (
                            <div className="mb-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                              <span className="font-semibold text-gray-800 dark:text-gray-200">Cover Letter: </span>
                              <span className="line-clamp-2">{application.coverLetter}</span>
                            </div>
                          )}

                          {application.notes && (
                            <div className="mb-3 rounded-xl bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/40 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2">
                              <StickyNote className="w-4 h-4 mt-0.5 shrink-0" />
                              <span className="line-clamp-2">{application.notes}</span>
                            </div>
                          )}

                          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                            Applied {getTimeAgo(application.appliedAt)}
                            {application.updatedAt ? ` • Updated ${getTimeAgo(application.updatedAt)}` : ''}
                            {application.hasResume ? ` • Resume: ${application.resumeName || 'Attached'}` : ''}
                          </div>
                        </div>

                        <div className="lg:ml-6 lg:min-w-[220px] flex flex-col gap-3">
                          <div>
                            <label
                              htmlFor={`status-${application.id}`}
                              className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5"
                            >
                              Application Status
                            </label>
                            <select
                              id={`status-${application.id}`}
                              value={application.status}
                              disabled={isWithdrawn || isUpdating}
                              onChange={(e) => handleStatusChange(application.id, e.target.value)}
                              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {isWithdrawn && <option value="WITHDRAWN">Withdrawn</option>}
                              {EMPLOYER_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenProfileModal(application)}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all text-sm font-semibold"
                            >
                              <User className="w-4 h-4" />
                              View Details & Notes
                            </button>

                            {application.hasResume && (
                              <button
                                type="button"
                                onClick={() => handleDownloadResume(application)}
                                disabled={isDownloading}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-sm font-semibold disabled:opacity-50"
                              >
                                <Download className="w-4 h-4" />
                                {isDownloading ? 'Downloading...' : 'Download Resume'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedApplication(application);
                                setShowContactModal(true);
                              }}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-semibold"
                            >
                              <Mail className="w-4 h-4" />
                              Contact Applicant
                            </button>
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
                    <span className="font-semibold text-gray-900 dark:text-white">{totalElements}</span> applications
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPageNumber(0)}
                      disabled={pageNumber === 0}
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                    >
                      First
                    </button>
                    <button
                      type="button"
                      onClick={() => setPageNumber((p) => p - 1)}
                      disabled={pageNumber === 0}
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Page {pageNumber + 1} of {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPageNumber((p) => p + 1)}
                      disabled={pageNumber >= totalPages - 1}
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                    >
                      Next
                    </button>
                    <button
                      type="button"
                      onClick={() => setPageNumber(totalPages - 1)}
                      disabled={pageNumber >= totalPages - 1}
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
      </div>

      {/* Contact Modal */}
      {showContactModal && selectedApplication && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowContactModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-4 bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center">
                {profilePictureUrl ? (
                  <img
                    src={profilePictureUrl}
                    alt={selectedApplication.applicantName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-2xl">
                    {(selectedApplication.applicantName || 'A').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {selectedApplication.applicantName}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {selectedApplication.applicantJobTitle || 'Applicant'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Email</div>
                  <div className="text-gray-900 dark:text-gray-100 truncate">
                    {selectedApplication.applicantEmail}
                  </div>
                </div>
                <a
                  href={`mailto:${selectedApplication.applicantEmail}?subject=Regarding your application for ${encodeURIComponent(jobTitle)}`}
                  className="shrink-0 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold"
                >
                  Send Email
                </a>
              </div>

              {selectedApplication.applicantMobileNumber && (
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl gap-3">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Phone</div>
                    <div className="text-gray-900 dark:text-gray-100">
                      {selectedApplication.applicantMobileNumber}
                    </div>
                  </div>
                  <a
                    href={`tel:${selectedApplication.applicantMobileNumber}`}
                    className="shrink-0 inline-flex items-center gap-1 px-4 py-2 border border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-sm font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile, Cover Letter, Resume & Notes Modal */}
      {showProfileModal && selectedApplication && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowProfileModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="p-6 sm:p-8 overflow-y-auto max-h-[90vh] space-y-6">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg mx-auto mb-4 bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center">
                  {profilePictureUrl ? (
                    <img
                      src={profilePictureUrl}
                      alt={selectedApplication.applicantName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-3xl">
                      {(selectedApplication.applicantName || 'A').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {selectedApplication.applicantName}
                </h3>
                <p className="text-lg text-primary-600 dark:text-primary-400 mb-1">
                  {selectedApplication.applicantJobTitle || 'Job Seeker'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {[selectedApplication.applicantLocation, selectedApplication.applicantExperienceLevel]
                    .filter(Boolean)
                    .join(' • ') || 'Profile details'}
                </p>
              </div>

              {/* Cover Letter */}
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  Cover Letter
                </h4>
                <div className="rounded-2xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200/70 dark:border-gray-600/50 p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedApplication.coverLetter || 'No cover letter provided.'}
                </div>
              </div>

              {/* Resume */}
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  Resume
                </h4>
                {selectedApplication.hasResume ? (
                  <div className="border border-gray-200 dark:border-gray-700 rounded-2xl p-4 bg-gray-50 dark:bg-gray-700/50 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {selectedApplication.resumeName || 'Applicant Resume'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Download attached resume file
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadResume(selectedApplication)}
                      disabled={downloadingResumeId === selectedApplication.id}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-semibold text-sm disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingResumeId === selectedApplication.id ? 'Downloading...' : 'Download'}
                    </button>
                  </div>
                ) : (
                  <div className="border border-gray-200 dark:border-gray-700 rounded-2xl p-4 bg-gray-50 dark:bg-gray-700/50 text-sm text-gray-500 dark:text-gray-400">
                    No resume uploaded by this applicant.
                  </div>
                )}
              </div>

              {/* Internal Employer Notes */}
              <div>
                <label
                  htmlFor="employer-internal-notes"
                  className="block text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2"
                >
                  Internal Employer Notes
                </label>
                <textarea
                  id="employer-internal-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add private notes about interviews, feedback, or next steps..."
                  className="w-full rounded-2xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
                <div className="mt-2 flex items-center justify-end gap-2">
                  {notesDraft && (
                    <button
                      type="button"
                      onClick={() => setNotesDraft('')}
                      disabled={savingNotes}
                      className="px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors disabled:opacity-60"
                  >
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>

              {/* Portfolio & Contact */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500 dark:text-gray-400">Email</span>
                  <span className="text-gray-900 dark:text-gray-100">{selectedApplication.applicantEmail}</span>
                </div>
                {selectedApplication.applicantMobileNumber && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500 dark:text-gray-400">Phone</span>
                    <span className="text-gray-900 dark:text-gray-100">{selectedApplication.applicantMobileNumber}</span>
                  </div>
                )}
                {selectedApplication.applicantPortfolioWebsite && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500 dark:text-gray-400">Portfolio</span>
                    <a
                      href={selectedApplication.applicantPortfolioWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1"
                    >
                      Visit <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <a
                  href={`mailto:${selectedApplication.applicantEmail}?subject=Regarding your application for ${encodeURIComponent(jobTitle)}`}
                  className="px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors text-sm font-semibold"
                >
                  Send Email
                </a>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default JobApplicants;
