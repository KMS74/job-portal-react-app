import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useJobsData } from '../contexts/JobsDataContext';
import { useCompanies } from '../contexts/CompaniesContext';

const RefreshButton = ({ showLabel = true, className = '' }) => {
  const { forceRefresh: refreshJobs, getCacheAge: getJobsCacheAge, loading: jobsLoading } = useJobsData();
  const { forceRefresh: refreshCompanies, getCacheAge: getCompaniesCacheAge, loading: companiesLoading } = useCompanies();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refreshJobs(), refreshCompanies()]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500); // Small delay for visual feedback
    }
  };

  const formatCacheAge = () => {
    const jobsAge = getJobsCacheAge();
    const companiesAge = getCompaniesCacheAge();

    if (!jobsAge && !companiesAge) return 'Never updated';

    const maxAge = Math.max(jobsAge || 0, companiesAge || 0);

    if (maxAge < 60) return `${maxAge}s ago`;
    if (maxAge < 3600) return `${Math.floor(maxAge / 60)}m ago`;
    return `${Math.floor(maxAge / 3600)}h ago`;
  };

  const isLoading = jobsLoading || companiesLoading || isRefreshing;

  const age = formatCacheAge();

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {showLabel && !isLoading && (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {age === 'Never updated' ? 'Not synced yet' : `Updated ${age}`}
        </span>
      )}
      <button
        onClick={handleRefresh}
        disabled={isLoading}
        className="btn-secondary px-3 py-2"
        title={`Last updated: ${age}`}
        aria-label="Refresh jobs and companies"
      >
        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
        {showLabel && <span className="hidden sm:inline">{isLoading ? 'Refreshing…' : 'Refresh'}</span>}
      </button>
    </div>
  );
};

export default RefreshButton;
