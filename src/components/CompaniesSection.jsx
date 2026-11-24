import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Users } from 'lucide-react'
import { useCompanies } from '../contexts/CompaniesContext'
import { useJobsData } from '../contexts/JobsDataContext'
import CompanyLogo from './CompanyLogo'
import { companySlug } from '../utils/format'

const CompaniesSection = () => {
  const { companies, loading } = useCompanies()
  const { jobs } = useJobsData()

  const topCompanies = useMemo(() => {
    const counts = jobs.reduce((acc, job) => {
      acc[job.company] = (acc[job.company] || 0) + 1
      return acc
    }, {})
    return companies.slice(0, 8).map((company) => ({ ...company, jobCount: counts[company.name] || 0 }))
  }, [companies, jobs])

  return (
    <section className="border-t border-slate-200/70 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 sm:py-24" aria-labelledby="companies-title">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Top companies</p>
            <h2 id="companies-title" className="section-title mt-2">Teams that are hiring</h2>
            <p className="section-subtitle">Learn about the culture, benefits, and open roles at leading companies.</p>
          </div>
          <Link to="/companies" className="btn-secondary self-start md:self-auto">
            View all {companies.length > 0 && companies.length} companies <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="card p-6" aria-hidden="true">
                  <div className="skeleton h-14 w-14 rounded-2xl" />
                  <div className="skeleton mt-5 h-4 w-2/3" />
                  <div className="skeleton mt-2 h-3 w-1/3" />
                  <div className="skeleton mt-6 h-3 w-1/2" />
                </div>
              ))
            : topCompanies.map((company) => (
                <Link key={company.name} to={`/companies/${companySlug(company.name)}`} className="card-interactive group flex flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <CompanyLogo src={company.logo} name={company.name} size="lg" className="h-14 w-14" />
                    {company.rating > 0 && (
                      <span className="flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-slate-300" aria-label={`Rated ${company.rating} out of 5`}>
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {Number(company.rating).toFixed(1)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 font-bold text-slate-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
                    {company.name}
                  </h3>
                  {company.industry && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{company.industry}</p>}

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                    <span className={company.jobCount > 0 ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}>
                      {company.jobCount > 0 ? `${company.jobCount} open ${company.jobCount === 1 ? 'role' : 'roles'}` : 'No open roles'}
                    </span>
                    {company.employees > 0 && (
                      <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {Intl.NumberFormat('en', { notation: 'compact' }).format(company.employees)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  )
}

export default CompaniesSection
