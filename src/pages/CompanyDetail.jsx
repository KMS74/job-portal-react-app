import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Heart,
  Lightbulb,
  MapPin,
  Scale,
  Sparkles,
  Star,
  BookOpen,
} from 'lucide-react'
import { useCompanies } from '../contexts/CompaniesContext'
import { useJobsData } from '../contexts/JobsDataContext'
import { useAuth } from '../context/AuthContext'
import CompanyLogo from '../components/CompanyLogo'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import { CardSkeleton } from '../components/ui/Skeletons'

const CompanyDetail = () => {
  const { id } = useParams()
  const { loading, getCompanyByName } = useCompanies()
  const { jobs } = useJobsData()
  const { isAuthenticated, isJobSeeker } = useAuth()
  const canFollow = !isAuthenticated || isJobSeeker
  const [company, setCompany] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [currentJobPage, setCurrentJobPage] = useState(1)
  const jobsPerPage = 6

  useEffect(() => {
    if (!loading) {
      const foundCompany = getCompanyByName(id)
      setCompany(foundCompany)
    }
  }, [id, loading, getCompanyByName])

  const companyJobs = useMemo(() => {
    if (!company) return []
    return jobs.filter(job => job.company === company.name)
  }, [company, jobs])

  const paginatedJobs = useMemo(() => {
    const startIndex = (currentJobPage - 1) * jobsPerPage
    return companyJobs.slice(startIndex, startIndex + jobsPerPage)
  }, [companyJobs, currentJobPage])

  const totalJobPages = Math.ceil(companyJobs.length / jobsPerPage)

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

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container-page space-y-6">
          <div className="skeleton h-48 w-full rounded-2xl" />
          <CardSkeleton count={3} />
        </div>
      </div>
    )
  }

  if (!loading && !company) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={Building2}
            title="Company not found"
            description="The company you're looking for doesn't exist or may have been removed."
            actionLabel="Back to companies"
            actionTo="/companies"
          />
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'jobs', label: `Jobs (${companyJobs.length})`, icon: BriefcaseBusiness },
    { id: 'culture', label: 'Culture', icon: Sparkles },
    { id: 'benefits', label: 'Benefits', icon: Award },
  ]

  return (
    <div className="page-shell">
      <div className="container-page">
        <Link
          to="/companies"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Companies
        </Link>

        {/* Company Header Card */}
        <div className="card mb-8 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <CompanyLogo src={company.logo} name={company.name} size="xl" />
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                  {company.name}
                </h1>
                <p className="mt-1 text-base font-semibold text-primary-600 dark:text-primary-400">
                  {company.industry}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {company.rating.toFixed(1)}
                  </span>
                  <span>Founded {company.founded}</span>
                  <span>{company.size} Company</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="chip-success tabular">{companyJobs.length} Open Positions</span>
                  <span className="chip-primary tabular">{company.locations.length} Locations</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:min-w-[190px]">
              <Link
                to={`/jobs?company=${encodeURIComponent(company.name)}`}
                className="btn-primary"
              >
                View all jobs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {canFollow && (
                <button type="button" className="btn-secondary">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  Follow company
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="segmented w-full sm:w-auto">
            {tabs.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <section className="card p-6 sm:p-8">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">About {company.name}</h2>
                  <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                    {company.description ||
                      `${company.name} is a leading ${company.industry.toLowerCase()} company that has been innovating since ${company.founded}. With a strong presence across ${company.locations.length} global locations, we're committed to delivering exceptional value to our customers and creating meaningful opportunities for our employees.`}
                  </p>
                  {!company.description && (
                    <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                      As a {company.size.toLowerCase()} organization, we foster a culture of innovation, collaboration, and growth.
                      Our team is passionate about pushing boundaries and creating solutions that make a real difference in people&apos;s lives.
                    </p>
                  )}
                </section>

                <section className="card p-6 sm:p-8">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Our Mission</h3>
                  <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
                    To empower businesses and individuals through innovative technology solutions that drive growth,
                    efficiency, and success in an ever-evolving digital landscape.
                  </p>
                </section>

                <section className="card p-6 sm:p-8">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Our Values</h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      { title: 'Innovation', desc: 'We embrace new ideas and creative solutions' },
                      { title: 'Excellence', desc: 'We strive for the highest quality in everything we do' },
                      { title: 'Collaboration', desc: 'We work together to achieve common goals' },
                      { title: 'Integrity', desc: 'We act with honesty and transparency' },
                    ].map(value => (
                      <div key={value.title} className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                        <h4 className="font-semibold text-slate-900 dark:text-white">{value.title}</h4>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{value.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'jobs' && (
              <section className="card p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Open Positions ({companyJobs.length})
                  </h2>
                  <Link
                    to={`/jobs?company=${encodeURIComponent(company.name)}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    View all
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {paginatedJobs.map(job => (
                    <Link
                      key={job.id}
                      to={`/jobs/${job.id}`}
                      className="card-interactive flex items-center justify-between gap-4 p-5"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-900 dark:text-white">{job.title}</h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {job.location}
                          </span>
                          <span>{job.jobType}</span>
                          <StatusBadge status={job.workType} label={job.workType} />
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="tabular font-semibold text-primary-600 dark:text-primary-400">
                            {formatSalary(job.salary.min, job.salary.max)}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Posted {getTimeAgo(job.postedDate)}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                    </Link>
                  ))}
                </div>

                {totalJobPages > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentJobPage(Math.max(1, currentJobPage - 1))}
                      disabled={currentJobPage === 1}
                      className="btn-secondary px-2.5 py-1.5"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {Array.from({ length: totalJobPages }, (_, i) => i + 1).map(pageNum => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentJobPage(pageNum)}
                        className={`btn-sm ${
                          currentJobPage === pageNum ? 'bg-primary-600 text-white' : 'btn-ghost'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCurrentJobPage(Math.min(totalJobPages, currentJobPage + 1))}
                      disabled={currentJobPage === totalJobPages}
                      className="btn-secondary px-2.5 py-1.5"
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'culture' && (
              <section className="card p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Company Culture</h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { title: 'Work-Life Balance', icon: Scale, desc: 'We believe in maintaining a healthy balance between work and personal life.' },
                    { title: 'Learning & Growth', icon: BookOpen, desc: 'Continuous learning opportunities and professional development programs.' },
                    { title: 'Diversity & Inclusion', icon: Globe, desc: 'We celebrate diversity and foster an inclusive environment for all.' },
                    { title: 'Innovation Culture', icon: Lightbulb, desc: 'Encouraging creative thinking and innovative solutions.' },
                  ].map(item => {
                    const Icon = item.icon
                    return (
                      <div key={item.title} className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.desc}</p>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {activeTab === 'benefits' && (
              <section className="card p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Benefits & Perks</h2>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    'Competitive salary and equity',
                    'Comprehensive health insurance',
                    'Dental and vision coverage',
                    'Flexible PTO policy',
                    'Latest tech equipment',
                    'Learning & development budget',
                    'Free meals and snacks',
                    'Gym membership reimbursement',
                    'Commuter benefits',
                    'Parental leave policy',
                    'Innovation time (20% projects)',
                    'Stock option programs',
                  ].map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primary-600 dark:bg-primary-400" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Company Stats</h3>
              <dl className="mt-4 space-y-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <div className="flex items-center justify-between pt-2 first:pt-0">
                  <dt className="text-slate-500 dark:text-slate-400">Founded</dt>
                  <dd className="tabular font-bold text-slate-900 dark:text-white">{company.founded}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Company size</dt>
                  <dd className="font-bold text-slate-900 dark:text-white">{company.size}</dd>
                </div>
                {company.employees && (
                  <div className="flex items-center justify-between pt-4">
                    <dt className="text-slate-500 dark:text-slate-400">Employees</dt>
                    <dd className="tabular font-bold text-slate-900 dark:text-white">
                      {company.employees.toLocaleString()}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Open positions</dt>
                  <dd className="tabular font-bold text-primary-600 dark:text-primary-400">{companyJobs.length}</dd>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <dt className="text-slate-500 dark:text-slate-400">Rating</dt>
                  <dd className="tabular inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {company.rating.toFixed(1)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Locations</h3>
              <div className="mt-4 space-y-2.5">
                {company.locations.map((location, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    <span>{location}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Get in Touch</h3>
              <div className="mt-4 space-y-2.5">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full"
                  >
                    Visit website
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button type="button" className="btn-secondary w-full">
                  Follow on LinkedIn
                </button>
                <button type="button" className="btn-ghost w-full">
                  Contact HR
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default CompanyDetail
