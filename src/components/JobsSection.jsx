import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, MapPin, Users } from "lucide-react";
import { useJobsData } from "../contexts/JobsDataContext";
import CompanyLogo from "./CompanyLogo";
import { formatSalary, timeAgo } from "../utils/format";

const sortOptions = [
  { id: "Recent", label: "Most recent" },
  { id: "Popular", label: "Most popular" },
  { id: "Salary", label: "Highest pay" },
  { id: "Remote", label: "Remote only" },
];

const PAGE_SIZE = 6;

const workTypeChip = (workType) =>
  workType === "Remote" ? "chip-success" : workType === "Hybrid" ? "chip-primary" : "chip-neutral";

export const JobCard = ({ job }) => (
  <Link to={`/jobs/${job.id}`} className="card-interactive group flex h-full flex-col p-6">
    <div className="flex items-start gap-4">
      <CompanyLogo src={job.companyLogo} name={job.company} />
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-bold text-slate-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
          {job.title}
        </h3>
        <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">{job.company}</p>
      </div>
      {job.workType && <span className={workTypeChip(job.workType)}>{job.workType}</span>}
    </div>

    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
      <span className="flex items-center gap-1.5">
        <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {job.location}
      </span>
      {job.jobType && (
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
          {job.jobType}
        </span>
      )}
    </div>

    {job.skills?.length > 0 && (
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Key skills">
        {job.skills.slice(0, 3).map((skill) => (
          <li key={skill} className="chip-neutral font-medium">{skill}</li>
        ))}
        {job.skills.length > 3 && <li className="chip px-1.5 font-medium text-slate-500">+{job.skills.length - 3}</li>}
      </ul>
    )}

    <div className="min-h-6 flex-1" aria-hidden="true" />
    <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
      <div>
        <p className="text-lg font-bold text-slate-900 dark:text-white">{formatSalary(job.salary)}</p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{timeAgo(job.postedDate)}</p>
      </div>
      <span className="flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
        View role
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </div>
  </Link>
);

const JobsSection = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSort, setActiveSort] = useState("Recent");
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);
  const { jobs, loading } = useJobsData();

  // Only offer categories that actually have jobs, most common first.
  const categories = useMemo(() => {
    const counts = jobs.reduce((acc, job) => {
      if (job.category) acc[job.category] = (acc[job.category] || 0) + 1;
      return acc;
    }, {});
    return ["All", ...Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 7)];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    let filtered = activeCategory === "All" ? jobs : jobs.filter((job) => job.category === activeCategory);
    switch (activeSort) {
      case "Popular":
        return [...filtered].sort((a, b) => (b.applicationsCount || 0) - (a.applicationsCount || 0));
      case "Salary":
        return [...filtered].sort((a, b) => (b.salary?.max || 0) - (a.salary?.max || 0));
      case "Remote":
        filtered = filtered.filter((job) => job.remote);
        return [...filtered].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
      default:
        return [...filtered].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    }
  }, [jobs, activeCategory, activeSort]);

  const displayedJobs = filteredJobs.slice(0, displayCount);

  const selectCategory = (category) => {
    setActiveCategory(category);
    setDisplayCount(PAGE_SIZE);
  };

  return (
    <section className="border-t border-slate-200/70 bg-white py-20 dark:border-slate-800 dark:bg-slate-950 sm:py-24" aria-labelledby="featured-jobs-title">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Featured jobs</p>
            <h2 id="featured-jobs-title" className="section-title mt-2">Fresh opportunities, hand-picked</h2>
            <p className="section-subtitle">Discover roles from companies that are hiring right now.</p>
          </div>
          <Link to="/jobs" className="btn-secondary self-start md:self-auto">
            Browse all jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
            {categories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => selectCategory(category)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="inline-flex shrink-0 self-start rounded-xl bg-slate-100 p-1 dark:bg-slate-900" role="group" aria-label="Sort jobs">
            {sortOptions.map((option) => {
              const active = activeSort === option.id;
              return (
                <button
                  key={option.id}
                  onClick={() => setActiveSort(option.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading jobs">
            {Array.from({ length: PAGE_SIZE }, (_, i) => (
              <div key={i} className="card p-6">
                <div className="flex gap-4">
                  <div className="skeleton h-12 w-12 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-3 w-1/2" />
                  </div>
                </div>
                <div className="skeleton mt-6 h-3 w-2/3" />
                <div className="mt-4 flex gap-2">
                  <div className="skeleton h-6 w-16 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
                <div className="skeleton mt-8 h-5 w-1/3" />
              </div>
            ))}
          </div>
        ) : displayedJobs.length === 0 ? (
          <div className="card mt-8 flex flex-col items-center px-6 py-16 text-center">
            <p className="font-semibold text-slate-900 dark:text-white">No jobs match this filter yet</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try another category or check back soon.</p>
            <button onClick={() => { selectCategory("All"); setActiveSort("Recent"); }} className="btn-secondary mt-5">
              Show all jobs
            </button>
          </div>
        ) : (
          <>
            <p className="mt-6 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              <Users className="h-4 w-4" aria-hidden="true" />
              Showing {displayedJobs.length} of {filteredJobs.length} jobs
            </p>
            <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </>
        )}

        {!loading && displayCount < filteredJobs.length && (
          <div className="mt-10 text-center">
            <button onClick={() => setDisplayCount((count) => count + PAGE_SIZE)} className="btn-secondary px-6">
              Load more jobs
              <span className="text-slate-400">({filteredJobs.length - displayCount} more)</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default JobsSection;
