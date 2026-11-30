import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Clock,
  Flame,
  Heart,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react'
import { useJobs } from '../context/JobContext'
import { useJobsData } from '../contexts/JobsDataContext'
import { useAuth } from '../context/AuthContext'
import ConfirmationModal from '../components/ConfirmationModal'
import ApplyJobModal from '../components/ApplyJobModal'
import CompanyLogo from '../components/CompanyLogo'
import EmptyState from '../components/ui/EmptyState'
import AlertBanner from '../components/ui/AlertBanner'
import StatusBadge from '../components/ui/StatusBadge'

const JobDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [notification, setNotification] = useState(null)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)

  const { applyForJob, saveJob, unsaveJob, isJobApplied, isJobSaved, withdrawApplication, getJobByIdSync } = useJobs()
  const { jobs: apiJobs, getJobById } = useJobsData()
  const { user, isAuthenticated, isJobSeeker } = useAuth()

  useEffect(() => {
    let foundJob = getJobById(id)
    if (!foundJob) {
      foundJob = getJobByIdSync(id, apiJobs)
    }
    if (foundJob) {
      setJob(foundJob)
    }
  }, [id, getJobById, getJobByIdSync, apiJobs])

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })
      return
    }
    if (!isJobSeeker) {
      showNotification('Only job seekers can apply for jobs', 'error')
      return
    }
    setShowApplyModal(true)
  }

  const confirmApply = async (coverLetter = '') => {
    const result = await applyForJob(job, coverLetter)
    setShowApplyModal(false)
    if (result.success) {
      showNotification(result.message, 'success')
    } else if (result.requiresProfile) {
      showNotification(result.error, 'error')
      setTimeout(() => {
        navigate('/profile')
      }, 2000)
    } else {
      showNotification(result.error, 'error')
    }
  }

  const handleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })
      return
    }
    if (!isJobSeeker) {
      showNotification('Only job seekers can save jobs', 'error')
      return
    }
    const isSaved = isJobSaved(job.id)
    const result = isSaved ? await unsaveJob(job.id) : await saveJob(job)
    if (result.success) {
      showNotification(result.message, 'success')
    } else {
      showNotification(result.error, 'error')
    }
  }

  const handleWithdraw = () => {
    if (!isAuthenticated || !isJobSeeker) return
    setShowWithdrawModal(true)
  }

  const confirmWithdraw = async () => {
    const result = await withdrawApplication(job.id)
    if (result.success) {
      showNotification(result.message, 'success')
    } else {
      showNotification(result.error, 'error')
    }
  }

  const formatSalary = (min, max) => {
    return `$${(min / 1000).toFixed(0)}k – $${(max / 1000).toFixed(0)}k`
  }

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

    if (diffInHours < 24) {
      return `${diffInHours}h ago`
    }
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  if (!job) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={BriefcaseBusiness}
            title="Job not found"
            description="The job you're looking for doesn't exist or may have been removed."
            actionLabel="Back to jobs"
            actionTo="/jobs"
          />
        </div>
      </div>
    )
  }

  const saved = isJobSeeker && isJobSaved(job.id)
  const applied = isJobSeeker && isJobApplied(job.id)
  const canInteractAsJobSeeker = !isAuthenticated || isJobSeeker
  const needsProfile = isAuthenticated && isJobSeeker && !user?.profileComplete

  return (
    <div className="page-shell">
      <div className="container-page">
        <Link
          to="/jobs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Jobs
        </Link>

        {/* Job Header Card */}
        <div className="card mb-8 p-6 sm:p-8">
          {notification && (
            <AlertBanner
              variant={notification.type === 'success' ? 'success' : 'error'}
              message={notification.message}
              onDismiss={() => setNotification(null)}
              className="mb-6"
            />
          )}

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <CompanyLogo src={job.companyLogo} name={job.company} size="xl" />

              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                  {job.title}
                </h1>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <span className="text-base font-bold text-primary-600 dark:text-primary-400">
                    {job.company}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {job.location}
                  </span>
                  <span>{job.jobType}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge status={job.workType} label={job.workType} />
                  <span className="chip-primary">{job.category}</span>
                  <span className="chip-neutral">{job.experienceLevel}</span>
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
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 lg:min-w-[220px] lg:items-end lg:border-t-0 lg:pt-0 dark:border-slate-800">
              <div className="lg:text-right">
                <div className="tabular text-2xl font-extrabold text-slate-950 sm:text-3xl dark:text-white">
                  {formatSalary(job.salary.min, job.salary.max)}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs font-medium text-slate-500 lg:justify-end dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Posted {getTimeAgo(job.postedDate)}
                  </span>
                  <span className="tabular inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {job.applicationsCount} applicants
                  </span>
                </div>
              </div>

              {canInteractAsJobSeeker && (
                <div className="flex flex-col gap-2.5 sm:flex-row lg:w-full lg:flex-col">
                  {applied ? (
                    <button type="button" onClick={handleWithdraw} className="btn-danger w-full">
                      Withdraw application
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApply}
                      disabled={needsProfile}
                      className="btn-primary w-full"
                    >
                      {!isAuthenticated
                        ? 'Login to apply'
                        : needsProfile
                          ? 'Complete profile first'
                          : 'Apply now'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSave}
                    className={`btn w-full ${
                      saved
                        ? 'border border-primary-200 bg-primary-50 text-primary-700 dark:border-primary-800 dark:bg-primary-950/50 dark:text-primary-300'
                        : 'btn-secondary'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                    {saved ? 'Saved' : isAuthenticated ? 'Save job' : 'Login to save'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Description */}
            <section className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Job Description</h2>
              <div className={`mt-4 leading-7 text-slate-600 dark:text-slate-300 ${!showFullDescription ? 'line-clamp-6' : ''}`}>
                {job.description}
              </div>
              <button
                type="button"
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                {showFullDescription ? 'Show less' : 'Read more'}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showFullDescription ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </section>

            {/* Requirements */}
            <section className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Requirements</h2>
              <ul className="mt-4 space-y-3">
                {job.requirements.map((req, index) => (
                  <li key={index} className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600 dark:bg-primary-400" />
                    <span className="leading-6">{req}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Benefits */}
            <section className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Benefits & Perks</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {job.benefits.map((benefit, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{benefit}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Job Overview</h3>
              <dl className="mt-4 space-y-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <div className="flex items-center justify-between pt-2 first:pt-0">
                  <dt className="text-slate-500 dark:text-slate-400">Job type</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{job.jobType}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Experience</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{job.experienceLevel}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Work type</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{job.workType}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{job.category}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Remote available</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{job.remote ? 'Yes' : 'No'}</dd>
                </div>
              </dl>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">About {job.company}</h3>
              <div className="mt-4 flex items-center gap-3.5">
                <CompanyLogo src={job.companyLogo} name={job.company} size="md" />
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{job.company}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{job.category}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Leading technology company focused on innovation and growth.
              </p>
              <Link
                to={`/companies/${job.company.toLowerCase().replace(/\s+/g, '-')}`}
                className="btn-secondary mt-5 w-full"
              >
                View company profile
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <ApplyJobModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        onSubmit={confirmApply}
        job={job}
      />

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
  )
}

export default JobDetail
