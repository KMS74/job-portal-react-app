import { useState } from 'react';
import { Loader2, Search, ShieldCheck, UserPlus } from 'lucide-react';
import { useCompanies } from '../../contexts/CompaniesContext';
import httpClient from '../../config/httpClient';
import { API_ENDPOINTS } from '../../config/api';
import PageHeader from '../../components/ui/PageHeader';
import AlertBanner from '../../components/ui/AlertBanner';

const ROLE_BADGE = {
  ROLE_EMPLOYER: { cls: 'chip-success', label: 'Employer' },
  ROLE_ADMIN: { cls: 'chip-danger', label: 'Admin' },
  ROLE_JOB_SEEKER: { cls: 'chip-primary', label: 'Job Seeker' },
};

const EmployerManagement = () => {
  const { companies, loading: companiesLoading } = useCompanies();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchEmail, setSearchEmail] = useState('');
  const [searchedUser, setSearchedUser] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [isElevating, setIsElevating] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const handleAssignCompany = async () => {
    setError('');
    setSuccess('');

    if (!searchedUser || !selectedCompanyId) {
      setError('Please select a company');
      return;
    }

    try {
      setIsAssigning(true);
      const response = await httpClient.patch(API_ENDPOINTS.ASSIGN_COMPANY_TO_EMPLOYER(searchedUser.userId), {
        companyId: parseInt(selectedCompanyId),
      });
      const updatedUser = response.data?.data ?? response.data;
      setSuccess(`Successfully assigned company to ${updatedUser.name || searchedUser.name}`);
      setSearchedUser(updatedUser);
    } catch (err) {
      console.error('Error assigning company:', err);
      setError(err.response?.data?.message || 'Failed to assign company');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleSearchUser = async (e) => {
    e.preventDefault();
    setSearchError('');
    setSearchedUser(null);
    setError('');
    setSuccess('');
    setSelectedCompanyId('');

    if (!searchEmail.trim()) {
      setSearchError('Please enter an email address');
      return;
    }

    try {
      setIsSearching(true);
      const response = await httpClient.get(API_ENDPOINTS.SEARCH_USER_BY_EMAIL, {
        params: { email: searchEmail },
      });
      setSearchedUser(response.data);
      if (response.data.companyId) {
        setSelectedCompanyId(response.data.companyId.toString());
      }
      setSearchError('');
    } catch (err) {
      console.error('Error searching user:', err);
      if (err.response?.status === 404) {
        setSearchError('User not found with this email address');
      } else {
        setSearchError(err.response?.data?.message || 'Failed to search user');
      }
      setSearchedUser(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleElevateToEmployer = async (userId) => {
    setError('');
    setSuccess('');

    try {
      setIsElevating(true);
      const response = await httpClient.patch(API_ENDPOINTS.ELEVATE_TO_EMPLOYER(userId));
      const updatedUser = response.data?.data ?? response.data;
      setSuccess(`Successfully elevated ${updatedUser.name} to ${updatedUser.role}`);
      setSearchedUser(updatedUser);
      if (updatedUser.companyId) {
        setSelectedCompanyId(updatedUser.companyId.toString());
      }
    } catch (err) {
      console.error('Error elevating user:', err);
      setError(err.response?.data?.message || 'Failed to elevate user to employer');
    } finally {
      setIsElevating(false);
    }
  };

  const roleInfo = searchedUser ? ROLE_BADGE[searchedUser.role] || { cls: 'chip-neutral', label: searchedUser.role } : null;

  return (
    <div className="page-shell">
      <div className="container-page max-w-4xl">
        <PageHeader
          eyebrow="Admin Workspace"
          backTo="/admin"
          backLabel="Back to Dashboard"
          title="Employer Management"
          description="Search users by email, elevate them to the employer role, and assign companies."
        />

        <div className="card mb-6 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Search and Elevate User
          </h2>

          <form onSubmit={handleSearchUser} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Enter user email address..."
                className="field pl-10"
                disabled={isSearching}
              />
            </div>
            <button type="submit" disabled={isSearching} className="btn-primary shrink-0">
              {isSearching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Searching...
                </>
              ) : (
                'Search user'
              )}
            </button>
          </form>

          <AlertBanner variant="error" message={searchError} onDismiss={() => setSearchError('')} className="mt-4" />

          {searchedUser && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">User Found</h3>
                <span className={roleInfo.cls}>{roleInfo.label}</span>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Name</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{searchedUser.name}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{searchedUser.email}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Mobile Number</dt>
                  <dd className="tabular mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {searchedUser.mobileNumber || 'N/A'}
                  </dd>
                </div>
                {searchedUser.companyName && (
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Assigned Company</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                      {searchedUser.companyName}
                    </dd>
                  </div>
                )}
                {searchedUser.createdAt && (
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Member Since</dt>
                    <dd className="tabular mt-0.5 font-semibold text-slate-900 dark:text-white">
                      {new Date(searchedUser.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700">
                {searchedUser.role === 'ROLE_JOB_SEEKER' && (
                  <button
                    type="button"
                    onClick={() => handleElevateToEmployer(searchedUser.userId)}
                    disabled={isElevating}
                    className="btn-primary"
                  >
                    {isElevating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Elevating...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        Elevate to employer
                      </>
                    )}
                  </button>
                )}

                {searchedUser.role === 'ROLE_EMPLOYER' && (
                  <div>
                    <label htmlFor="assign-company-select" className="field-label">
                      {searchedUser.companyId ? 'Reassign Company' : 'Assign Company'}
                    </label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <select
                        id="assign-company-select"
                        value={selectedCompanyId}
                        onChange={(e) => setSelectedCompanyId(e.target.value)}
                        className="field flex-1"
                        disabled={isAssigning || companiesLoading}
                      >
                        <option value="">-- Select a company --</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>
                            {company.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAssignCompany}
                        disabled={!selectedCompanyId || isAssigning}
                        className="btn-primary shrink-0"
                      >
                        {isAssigning ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Assigning...
                          </>
                        ) : (
                          'Assign company'
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {searchedUser.role === 'ROLE_ADMIN' && (
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Admin users cannot be elevated or assigned to companies.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} className="mb-4" />
        <AlertBanner variant="error" message={error} onDismiss={() => setError('')} className="mb-4" />
      </div>
    </div>
  );
};

export default EmployerManagement;
