import { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUp,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  ChevronDown,
  Clock,
  Flame,
  Heart,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react'
import { jobTitles, experienceLevels } from '../data/mockData'
import { useJobs } from '../context/JobContext'
import { useJobsData } from '../contexts/JobsDataContext'
import { useAuth } from '../context/AuthContext'
import RefreshButton from '../components/RefreshButton'
import ConfirmationModal from '../components/ConfirmationModal'
import CompanyLogo from '../components/CompanyLogo'
import { formatSalary, timeAgo } from '../utils/format'

const JOBS_PER_PAGE = 20

const workTypeChip = (workType) =>
  workType === 'Remote' ? 'chip-success' : workType === 'Hybrid' ? 'chip-primary' : 'chip-neutral'

const Jobs = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const resultsRef = useRef(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [experienceFilter, setExperienceFilter] = useState('')
  const [workTypeFilter, setWorkTypeFilter] = useState('')
  const [salaryMinFilter, setSalaryMinFilter] = useState('')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const [sortBy, setSortBy] = useState('recent')
  const [visibleCount, setVisibleCount] = useState(JOBS_PER_PAGE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [notification, setNotification] = useState(null)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)

  const { applyForJob, saveJob, unsaveJob, isJobApplied, isJobSaved, withdrawApplication, getAllJobsSync } = useJobs()
  const { jobs: apiJobs, loading: jobsLoading, error: jobsError, forceRefresh } = useJobsData()
  const { isAuthenticated, isJobSeeker, isEmployer, user } = useAuth()

  const allJobs = useMemo(() => getAllJobsSync(apiJobs), [apiJobs, getAllJobsSync])
  const employerJobs = useMemo(() => {
    if (!isEmployer) return []

    return allJobs.filter((job) => {
      const hasMatchingCompanyId = user?.companyId != null && job.companyId != null && Number(user.companyId) === Number(job.companyId)
      const hasMatchingCompanyName = user?.company && job.company && user.company.toLowerCase() === job.company.toLowerCase()
      return hasMatchingCompanyId || hasMatchingCompanyName
    })
  }, [allJobs, isEmployer, user?.company, user?.companyId])
  const employerJobIds = useMemo(() => new Set(employerJobs.map((job) => job.id)), [employerJobs])
  const activeEmployerJobs = employerJobs.filter((job) => job.status === 'ACTIVE').length
  const employerApplicantCount = employerJobs.reduce((total, job) => total + (job.applicationsCount || 0), 0)

  // Initialize filters from URL parameters
  useEffect(() => {
    const searchParam = searchParams.get('search')
    const locationParam = searchParams.get('location')
    const companyParam = searchParams.get('company')

    if (searchParam) setSearchTerm(searchParam)
    if (locationParam) setLocationFilter(locationParam)
    if (companyParam) setSearchTerm(companyParam)
  }, [searchParams])

  // Any filter change resets visible count back to the initial batch.
  useEffect(() => {
    setVisibleCount(JOBS_PER_PAGE)
  }, [searchTerm, locationFilter, categoryFilter, experienceFilter, workTypeFilter, salaryMinFilter, remoteOnly, sortBy])

  const filteredJobs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    const place = locationFilter.trim().toLowerCase()
    const filtered = allJobs.filter((job) => {
      const matchesSearch =
        !term ||
        job.title.toLowerCase().includes(term) ||
        job.company.toLowerCase().includes(term) ||
        job.skills?.some((skill) => skill.toLowerCase().includes(term))
      const matchesLocation = !place || job.location.toLowerCase().includes(place)
      const matchesCategory = !categoryFilter || job.category === categoryFilter
      const matchesExperience = !experienceFilter || job.experienceLevel === experienceFilter
      const matchesWorkType = !workTypeFilter || job.workType === workTypeFilter
      const matchesSalary = !salaryMinFilter || job.salary.min >= parseInt(salaryMinFilter)
      const matchesRemote = !remoteOnly || job.remote

      return matchesSearch && matchesLocation && matchesCategory && matchesExperience && matchesWorkType && matchesSalary && matchesRemote
    })

    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate))
        break
      case 'salary-high':
        filtered.sort((a, b) => b.salary.max - a.salary.max)
        break
      case 'salary-low':
        filtered.sort((a, b) => a.salary.min - b.salary.min)
        break
      case 'company':
        filtered.sort((a, b) => a.company.localeCompare(b.company))
        break
      default:
        break
    }

    return filtered
  }, [allJobs, searchTerm, locationFilter, categoryFilter, experienceFilter, workTypeFilter, salaryMinFilter, remoteOnly, sortBy])

  const displayedJobs = filteredJobs.slice(0, visibleCount)
  const hasMore = visibleCount < filteredJobs.length
  const remainingCount = Math.max(0, filteredJobs.length - visibleCount)
  const nextBatchCount = Math.min(JOBS_PER_PAGE, remainingCount)
  const activeFilterCount = [categoryFilter, experienceFilter, workTypeFilter, salaryMinFilter, remoteOnly].filter(Boolean).length
  const hasAnyFilter = activeFilterCount > 0 || searchTerm || locationFilter

  const resetFilters = () => {
    setSearchTerm('')
    setLocationFilter('')
    setCategoryFilter('')
    setExperienceFilter('')
    setWorkTypeFilter('')
    setSalaryMinFilter('')
    setRemoteOnly(false)
    setVisibleCount(JOBS_PER_PAGE)
  }

  const handleLoadMore = () => {
    setIsLoadingMore(true)
    setTimeout(() => {
      setVisibleCount((prev) => prev + JOBS_PER_PAGE)
      setIsLoadingMore(false)
    }, 250)
  }

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3500)
  }

  const requireLogin = () => navigate('/login', { state: { from: { pathname: '/jobs' } } })

  const handleQuickApply = (job) => {
    if (!isAuthenticated) return requireLogin()
    if (!isJobSeeker) return
    setSelectedJob(job)
    setShowApplyModal(true)
  }

  const confirmApply = async () => {
    if (!selectedJob) return
    const result = await applyForJob(selectedJob)
    if (result.success) {
      showNotification(result.message, 'success')
    } else {
      showNotification(result.error, 'error')
      if (result.requiresProfile) setTimeout(() => navigate('/profile'), 2000)
    }
    setSelectedJob(null)
  }

  const handleWithdraw = (job) => {
    setSelectedJob(job)
    setShowWithdrawModal(true)
  }

  const confirmWithdraw = async () => {
    if (!selectedJob) return
    const result = await withdrawApplication(selectedJob.id)
    showNotification(result.success ? result.message : result.error, result.success ? 'success' : 'error')
    setSelectedJob(null)
  }

  const handleSaveToggle = async (job) => {
    if (!isAuthenticated) return requireLogin()
    if (!isJobSeeker) return
    const result = isJobSaved(job.id) ? await unsaveJob(job.id) : await saveJob(job)
    showNotification(result.success ? result.message : result.error, result.success ? 'success' : 'error')
  }

  const renderApplyAction = (job) => {
    if (isJobApplied(job.id)) {
      return (
        <button onClick={() => handleWithdraw(job)} className="btn-danger-outline">
          Withdraw
        </button>
      )
    }
    if (isAuthenticated && isJobSeeker && !user?.profileComplete) {
      return (
        <Link to="/profile" className="btn border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          Complete profile to apply
        </Link>
      )
    }
    if (isAuthenticated && !isJobSeeker) return null
    return (
      <button onClick={() => handleQuickApply(job)} className="btn-primary">
        {isAuthenticated ? 'Quick apply' : 'Log in to apply'}
      </button>
    )
  }

  // ----- Filter panel (shared between desktop sidebar and mobile drawer) -----
  const filterPanel = (
    <div className="space-y-5">
      <div>
        <label htmlFor="filter-category" className="field-label">Category</label>
        <select id="filter-category" className="field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {Object.keys(jobTitles).map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-experience" className="field-label">Experience</label>
        <select id="filter-experience" className="field" value={experienceFilter} onChange={(e) => setExperienceFilter(e.target.value)}>
          <option value="">Any experience</option>
          {experienceLevels.map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="field-label">Work type</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {['', 'Remote', 'Hybrid', 'On-site'].map((type) => (
            <button
              key={type || 'any'}
              type="button"
              onClick={() => setWorkTypeFilter(type)}
              aria-pressed={workTypeFilter === type}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                workTypeFilter === type
                  ? 'border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-500 dark:bg-primary-950/60 dark:text-primary-300'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {type || 'Any'}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="filter-salary" className="field-label">Minimum salary</label>
        <select id="filter-salary" className="field" value={salaryMinFilter} onChange={(e) => setSalaryMinFilter(e.target.value)}>
          <option value="">Any salary</option>
          {[40000, 60000, 80000, 100000, 120000, 150000, 200000].map((value) => (
            <option key={value} value={value}>${value / 1000}k+</option>
          ))}
        </select>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-3 dark:border-slate-700">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Remote-friendly only</span>
        <input type="checkbox" className="peer sr-only" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} />
        <span
          aria-hidden="true"
          className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors peer-checked:bg-primary-600 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-500/30 dark:bg-slate-600 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
        />
      </label>

      {hasAnyFilter && (
        <button onClick={resetFilters} className="btn-ghost w-full">
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear all filters
        </button>
      )}
    </div>
  )

  if (jobsError) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">We couldn't load jobs</h1>
        <p className="mt-2 max-w-md text-slate-600 dark:text-slate-400">{jobsError}</p>
        {forceRefresh && (
          <button onClick={() => forceRefresh()} className="btn-primary mt-6">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950">
      {/* Header + search */}
      <div className="relative isolate overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="hero-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container-page py-10 sm:py-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                {isEmployer ? 'Talent marketplace' : 'Find your next role'}
              </h1>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                {jobsLoading ? 'Loading opportunities…' : `${allJobs.length.toLocaleString()} open positions from top companies`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isEmployer && (
                <>
                  <Link to="/employer/jobs" className="btn-secondary">
                    <ClipboardList className="h-4 w-4" aria-hidden="true" /> Manage postings
                  </Link>
                  <Link to="/post-job" className="btn-primary">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Post a job
                  </Link>
                </>
              )}
              <RefreshButton />
            </div>
          </div>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 grid gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/5 sm:grid-cols-[1fr_1fr] dark:border-slate-700 dark:bg-slate-900"
          >
            <label className="flex items-center gap-3 rounded-xl px-3 py-2.5 focus-within:bg-primary-50 dark:focus-within:bg-primary-950/30">
              <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="sr-only">Job title, company, or skill</span>
              <input
                type="search"
                placeholder="Job title, company, or skill"
                className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>
            <label className="flex items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-2.5 focus-within:bg-primary-50 sm:border-l sm:border-t-0 dark:border-slate-800 dark:focus-within:bg-primary-950/30">
              <MapPin className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="sr-only">Location</span>
              <input
                type="search"
                placeholder="City, state, or country"
                className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              />
            </label>
          </form>
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[17rem_1fr] lg:py-10">
        {/* Desktop filters */}
        <aside className="hidden lg:block" aria-label="Job filters">
          <div className="card sticky top-24 p-5">
            <h2 className="mb-5 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
            </h2>
            {filterPanel}
          </div>
        </aside>

        <section ref={resultsRef} className="min-w-0 scroll-mt-24" aria-labelledby="results-heading">
          {/* Results toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div aria-live="polite">
              <h2 id="results-heading" className="text-lg font-bold text-slate-900 dark:text-white">
                {jobsLoading ? 'Loading jobs…' : `${filteredJobs.length.toLocaleString()} ${filteredJobs.length === 1 ? 'job' : 'jobs'} found`}
              </h2>
              {!jobsLoading && filteredJobs.length > 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Showing {Math.min(visibleCount, filteredJobs.length)} of {filteredJobs.length.toLocaleString()} jobs
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters((open) => !open)}
                className="btn-secondary lg:hidden"
                aria-expanded={showFilters}
                aria-controls="mobile-filters"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-xs text-white">{activeFilterCount}</span>
                )}
              </button>
              <label htmlFor="sort-by" className="sr-only">Sort by</label>
              <select id="sort-by" className="field w-auto py-2" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recent">Most recent</option>
                <option value="salary-high">Salary: high to low</option>
                <option value="salary-low">Salary: low to high</option>
                <option value="company">Company A–Z</option>
              </select>
            </div>
          </div>

          {/* Mobile filters */}
          {showFilters && (
            <div id="mobile-filters" className="card animate-fade-in mt-4 p-5 lg:hidden">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 dark:text-white">Filters</h3>
                <button onClick={() => setShowFilters(false)} className="btn-ghost p-1.5" aria-label="Close filters">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {filterPanel}
            </div>
          )}

          {/* Job list */}
          <div className="mt-6 space-y-4">
            {jobsLoading &&
              Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="card flex gap-4 p-6" aria-hidden="true">
                  <div className="skeleton h-12 w-12 rounded-xl" />
                  <div className="flex-1 space-y-3">
                    <div className="skeleton h-4 w-1/2" />
                    <div className="skeleton h-3 w-1/3" />
                    <div className="flex gap-2">
                      <div className="skeleton h-6 w-16 rounded-full" />
                      <div className="skeleton h-6 w-20 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}

            {!jobsLoading && filteredJobs.length === 0 && (
              <div className="card flex flex-col items-center px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <SearchX className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">No jobs match your search</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Try different keywords, widen your location, or remove some filters.
                </p>
                {hasAnyFilter && (
                  <button onClick={resetFilters} className="btn-secondary mt-5">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear all filters
                  </button>
                )}
              </div>
            )}

            {!jobsLoading &&
              displayedJobs.map((job) => {
                const saved = isJobSaved(job.id)
                return (
                  <article key={job.id} className="card group relative p-5 transition hover:border-primary-300 hover:shadow-md sm:p-6 dark:hover:border-primary-700">
                    <div className="flex flex-col gap-5 md:flex-row md:items-start">
                      <div className="flex min-w-0 flex-1 gap-4">
                        <CompanyLogo src={job.companyLogo} name={job.company} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900 dark:text-white">
                              <Link to={`/jobs/${job.id}`} className="hover:text-primary-600 dark:hover:text-primary-400">
                                {job.title}
                              </Link>
                            </h3>
                            {job.featured && (
                              <span className="chip-warning"><Star className="h-3 w-3 fill-current" aria-hidden="true" /> Featured</span>
                            )}
                            {job.urgent && (
                              <span className="chip-danger"><Flame className="h-3 w-3" aria-hidden="true" /> Urgent</span>
                            )}
                            {isJobApplied(job.id) && (
                              <span className="chip-success"><CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Applied</span>
                            )}
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                            <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{job.location}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{job.jobType}</span>
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {job.workType && <span className={workTypeChip(job.workType)}>{job.workType}</span>}
                            {job.category && <span className="chip-neutral">{job.category}</span>}
                            {job.experienceLevel && <span className="chip-neutral">{job.experienceLevel}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 md:shrink-0 md:items-end md:border-0 md:pt-0 dark:border-slate-800">
                        <div className="md:text-right">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{formatSalary(job.salary)}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 md:justify-end dark:text-slate-400">
                            {timeAgo(job.postedDate)}
                            {job.applicationsCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <Users className="h-3 w-3" aria-hidden="true" /> {job.applicationsCount} applicants
                              </>
                            )}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 md:flex-nowrap md:justify-end">
                          {!isEmployer && renderApplyAction(job)}
                          {!isEmployer && (!isAuthenticated || isJobSeeker) && (
                            <button
                              onClick={() => handleSaveToggle(job)}
                              aria-pressed={saved}
                              aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                              title={saved ? 'Saved' : isAuthenticated ? 'Save job' : 'Log in to save'}
                              className={`btn border px-3 ${
                                saved
                                  ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400'
                                  : 'border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:text-red-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                              }`}
                            >
                              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                            </button>
                          )}
                          <Link to={`/jobs/${job.id}`} className="btn-secondary">Details</Link>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
          </div>

          {/* Load More Section */}
          {!jobsLoading && filteredJobs.length > 0 && (
            <div className="mt-12 flex flex-col items-center">
              {hasMore ? (
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="btn-primary gap-2 px-7 py-3 text-sm font-semibold shadow-md shadow-primary-500/10 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Loading more jobs…</span>
                      </>
                    ) : (
                      <>
                        <span>Load more jobs</span>
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold text-white">
                          +{nextBatchCount}
                        </span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  {remainingCount > nextBatchCount && (
                    <button
                      onClick={() => setVisibleCount(filteredJobs.length)}
                      className="btn-ghost text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      Show all ({remainingCount} remaining)
                    </button>
                  )}
                </div>
              ) : (
                filteredJobs.length > JOBS_PER_PAGE && (
                  <div className="flex flex-col items-center gap-3 py-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      <span>You've reached the end — all {filteredJobs.length} jobs loaded</span>
                    </div>
                    <button
                      onClick={scrollToResults}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline dark:text-primary-400 dark:hover:text-primary-300 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Back to top
                    </button>
                  </div>
                )
              )}
            </div>
          )}
        </section>
      </div>

      {/* Toast notification — fixed so it's visible wherever the user has scrolled */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4 sm:justify-end sm:px-6" aria-live="polite">
        {notification && (
          <div
            role="status"
            className={`animate-fade-in-up pointer-events-auto flex max-w-sm items-start gap-3 rounded-xl border p-4 text-sm font-medium shadow-lg ${
              notification.type === 'success'
                ? 'border-emerald-200 bg-white text-emerald-800 dark:border-emerald-900 dark:bg-slate-900 dark:text-emerald-300'
                : 'border-red-200 bg-white text-red-800 dark:border-red-900 dark:bg-slate-900 dark:text-red-300'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span>{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-auto text-slate-400 hover:text-slate-600" aria-label="Dismiss">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        onConfirm={confirmApply}
        title="Apply for this job?"
        message={selectedJob ? `You're applying for ${selectedJob.title} at ${selectedJob.company}. Make sure your profile is up to date before submitting.` : ''}
        confirmText="Submit application"
        cancelText="Cancel"
        type="success"
      />

      <ConfirmationModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        onConfirm={confirmWithdraw}
        title="Withdraw application?"
        message="Are you sure you want to withdraw your application? This action cannot be undone."
        confirmText="Withdraw"
        cancelText="Keep application"
        type="danger"
      />
    </div>
  )
}

export default Jobs
