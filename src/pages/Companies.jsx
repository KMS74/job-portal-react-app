import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  Search,
  SearchX,
  Star,
} from 'lucide-react'
import { useCompanies } from '../contexts/CompaniesContext'
import { useJobsData } from '../contexts/JobsDataContext'
import CompanyLogo from '../components/CompanyLogo'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { CardSkeleton } from '../components/ui/Skeletons'

const Companies = () => {
  const { companies, loading, error, refetch } = useCompanies()
  const { jobs } = useJobsData()
  const [searchTerm, setSearchTerm] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')
  const [sizeFilter, setSizeFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [ratingFilter, setRatingFilter] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const COMPANIES_PER_PAGE = 12
  const [visibleCount, setVisibleCount] = useState(COMPANIES_PER_PAGE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const industries = [...new Set(companies.map(company => company.industry))].sort()
  const sizes = [...new Set(companies.map(company => company.size))].sort()

  const enhancedCompanies = useMemo(() => {
    return companies.map(company => {
      const jobCount = jobs.filter(job => job.company === company.name).length
      return { ...company, jobCount }
    })
  }, [companies, jobs])

  const filteredCompanies = useMemo(() => {
    let filtered = enhancedCompanies.filter(company => {
      const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           company.industry.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesIndustry = !industryFilter || company.industry === industryFilter
      const matchesSize = !sizeFilter || company.size === sizeFilter
      const matchesLocation = !locationFilter || company.locations.some(loc =>
        loc.toLowerCase().includes(locationFilter.toLowerCase())
      )
      const matchesRating = !ratingFilter || company.rating >= parseFloat(ratingFilter)

      return matchesSearch && matchesIndustry && matchesSize && matchesLocation && matchesRating
    })

    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating)
        break
      case 'jobs':
        filtered.sort((a, b) => b.jobCount - a.jobCount)
        break
      case 'founded':
        filtered.sort((a, b) => b.founded - a.founded)
        break
      default:
        break
    }

    return filtered
  }, [enhancedCompanies, searchTerm, industryFilter, sizeFilter, locationFilter, ratingFilter, sortBy])

  const displayedCompanies = filteredCompanies.slice(0, visibleCount)
  const hasMore = visibleCount < filteredCompanies.length
  const remainingCount = Math.max(0, filteredCompanies.length - visibleCount)
  const nextBatchCount = Math.min(COMPANIES_PER_PAGE, remainingCount)

  useEffect(() => {
    setVisibleCount(COMPANIES_PER_PAGE)
  }, [searchTerm, industryFilter, sizeFilter, locationFilter, ratingFilter, sortBy])

  const resetFilters = () => {
    setSearchTerm('')
    setIndustryFilter('')
    setSizeFilter('')
    setLocationFilter('')
    setRatingFilter('')
    setVisibleCount(COMPANIES_PER_PAGE)
  }

  const handleLoadMore = () => {
    setIsLoadingMore(true)
    setTimeout(() => {
      setVisibleCount(prev => prev + COMPANIES_PER_PAGE)
      setIsLoadingMore(false)
    }, 250)
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container-page">
          <div className="mb-8 space-y-3">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-9 w-64" />
            <div className="skeleton h-4 w-96" />
          </div>
          <CardSkeleton count={6} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={AlertTriangle}
            title="Error loading companies"
            description={error}
            actionLabel="Try again"
            onAction={refetch}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <div className="container-page">
        <PageHeader
          eyebrow="Directory"
          title="Top Companies"
          description={`Discover ${companies.length} companies actively hiring talent across industries.`}
        />

        {/* Search and Filters */}
        <div className="card mb-8 p-5 sm:p-6">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="Company name or industry..."
                className="field pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="Location..."
                className="field pl-10"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              className="field"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="">All Industries</option>
              {industries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>

            <select
              className="field"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
            >
              <option value="">All Sizes</option>
              {sizes.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>

            <select
              className="field"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
            >
              <option value="">All Ratings</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.0">4.0+ Stars</option>
              <option value="3.5">3.5+ Stars</option>
              <option value="3.0">3.0+ Stars</option>
            </select>

            <select
              className="field"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="name">Sort by Name</option>
              <option value="rating">Sort by Rating</option>
              <option value="jobs">Sort by Jobs</option>
              <option value="founded">Sort by Founded</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
            >
              Clear all filters
            </button>
            <span className="tabular text-slate-500 dark:text-slate-400">
              Showing {Math.min(visibleCount, filteredCompanies.length)} of {filteredCompanies.length}{' '}
              {filteredCompanies.length === 1 ? 'company' : 'companies'}
            </span>
          </div>
        </div>

        {filteredCompanies.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No companies found"
            description="We couldn't find any companies matching your search criteria. Try adjusting your filters or search keywords."
            actionLabel="Clear all filters"
            onAction={resetFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedCompanies.map((company) => (
                <Link
                  key={company.name}
                  to={`/companies/${company.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`}
                  className="card-interactive group flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <CompanyLogo src={company.logo} name={company.name} size="lg" />
                      <span className="chip-warning tabular">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                        {company.rating.toFixed(1)}
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
                      {company.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{company.industry}</p>

                    <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Company size</dt>
                        <dd className="font-semibold text-slate-900 dark:text-white">{company.size}</dd>
                      </div>
                      {company.employees && (
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">Employees</dt>
                          <dd className="tabular font-semibold text-slate-900 dark:text-white">
                            {company.employees.toLocaleString()}
                          </dd>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Open roles</dt>
                        <dd className="tabular font-semibold text-primary-600 dark:text-primary-400">
                          {company.jobCount} positions
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Founded</dt>
                        <dd className="tabular font-semibold text-slate-900 dark:text-white">{company.founded}</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {company.locations.slice(0, 3).map((location, idx) => (
                        <span key={idx} className="chip-neutral">
                          {location}
                        </span>
                      ))}
                      {company.locations.length > 3 && (
                        <span className="chip-neutral">+{company.locations.length - 3} more</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-primary-600 dark:border-slate-800 dark:text-primary-400">
                    <span>View company</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-12 flex flex-col items-center text-center">
              {hasMore ? (
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="btn-primary px-6 py-3"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Loading more...
                      </>
                    ) : (
                      <>
                        <span>Load more companies</span>
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">+{nextBatchCount}</span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  {remainingCount > nextBatchCount && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredCompanies.length)}
                      className="btn-ghost"
                    >
                      Show all ({remainingCount} remaining)
                    </button>
                  )}
                </div>
              ) : (
                filteredCompanies.length > COMPANIES_PER_PAGE && (
                  <div className="flex flex-col items-center gap-3">
                    <span className="chip-neutral px-4 py-2 text-sm font-medium">
                      <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      All {filteredCompanies.length} companies loaded
                    </span>
                    <button
                      type="button"
                      onClick={scrollToTop}
                      className="btn-ghost text-primary-600 dark:text-primary-400"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      Back to top
                    </button>
                  </div>
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Companies
