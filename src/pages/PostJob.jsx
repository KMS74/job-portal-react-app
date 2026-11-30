import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJobsData } from '../contexts/JobsDataContext';
import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import AlertBanner from '../components/ui/AlertBanner';
import EmptyState from '../components/ui/EmptyState';

const parseListField = (value) => {
  if (Array.isArray(value)) return value.length > 0 ? value : [''];
  if (!value) return [''];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [value];
  } catch {
    return [value];
  }
};

const toDateInputValue = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const PostJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    jobType: 'Full-time',
    workType: 'On-site',
    category: 'Technology',
    experienceLevel: 'Mid-level',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'USD',
    salaryPeriod: 'year',
    applicationDeadline: '',
    requirements: [''],
    benefits: [''],
    remote: false,
    featured: false,
    urgent: false,
    status: 'ACTIVE',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingJob, setIsLoadingJob] = useState(false);

  const { user, isEmployer, isAuthenticated, isLoading: authLoading } = useAuth();
  const { forceRefresh } = useJobsData();
  const navigate = useNavigate();
  const { jobId } = useParams();
  const isEditing = Boolean(jobId);

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
  const workTypes = ['Remote', 'Hybrid', 'On-site'];
  const categories = ['Technology', 'Marketing', 'Sales', 'Design', 'Finance', 'Operations', 'Other'];
  const experienceLevels = ['Entry-level', 'Mid-level', 'Senior-level', 'Executive'];
  const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR'];
  const salaryPeriods = ['year', 'month', 'hour'];

  useEffect(() => {
    if (!isEditing || !isAuthenticated || !isEmployer) return;

    const loadJob = async () => {
      try {
        setIsLoadingJob(true);
        setErrors({});
        const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_JOB_BY_ID(jobId));
        const job = response.data?.data ?? response.data;

        setFormData({
          title: job.title ?? '',
          description: job.description ?? '',
          location: job.location ?? '',
          jobType: job.jobType ?? 'Full-time',
          workType: job.workType ?? 'On-site',
          category: job.category ?? 'Technology',
          experienceLevel: job.experienceLevel ?? 'Mid-level',
          salaryMin: job.salaryMin ?? '',
          salaryMax: job.salaryMax ?? '',
          salaryCurrency: job.salaryCurrency ?? 'USD',
          salaryPeriod: job.salaryPeriod ?? 'year',
          applicationDeadline: toDateInputValue(job.applicationDeadline),
          requirements: parseListField(job.requirements),
          benefits: parseListField(job.benefits),
          remote: Boolean(job.remote),
          featured: Boolean(job.featured),
          urgent: Boolean(job.urgent),
          status: job.status ?? 'ACTIVE',
        });
      } catch (error) {
        console.error('Error loading job:', error);
        setErrors({
          general: error.response?.data?.message || 'Failed to load this job. Please try again.',
        });
      } finally {
        setIsLoadingJob(false);
      }
    };

    loadJob();
  }, [isAuthenticated, isEditing, isEmployer, jobId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleArrayChange = (index, value, field) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeArrayItem = (index, field) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Job description is required';
    }
    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }
    if (!formData.salaryMin || formData.salaryMin < 1000) {
      newErrors.salaryMin = 'Minimum salary must be at least $1,000';
    }
    if (!formData.salaryMax || formData.salaryMax < 1000) {
      newErrors.salaryMax = 'Maximum salary must be at least $1,000';
    }
    if (parseInt(formData.salaryMax) <= parseInt(formData.salaryMin)) {
      newErrors.salaryMax = 'Maximum salary must be higher than minimum salary';
    }

    const validRequirements = formData.requirements.filter(req => req.trim());
    if (validRequirements.length === 0) {
      newErrors.requirements = 'At least one requirement is needed';
    }

    const validBenefits = formData.benefits.filter(benefit => benefit.trim());
    if (validBenefits.length === 0) {
      newErrors.benefits = 'At least one benefit is needed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const requirementsList = formData.requirements.filter(req => req.trim());
      const benefitsList = formData.benefits.filter(benefit => benefit.trim());

      const jobData = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        jobType: formData.jobType,
        workType: formData.workType,
        category: formData.category,
        experienceLevel: formData.experienceLevel,
        salaryMin: parseFloat(formData.salaryMin),
        salaryMax: parseFloat(formData.salaryMax),
        salaryCurrency: formData.salaryCurrency,
        salaryPeriod: formData.salaryPeriod,
        requirements: requirementsList.length > 0 ? JSON.stringify(requirementsList) : null,
        benefits: benefitsList.length > 0 ? JSON.stringify(benefitsList) : null,
        applicationDeadline: formData.applicationDeadline ? new Date(formData.applicationDeadline).toISOString() : null,
        remote: formData.workType === 'Remote' || formData.remote,
        featured: formData.featured,
        urgent: formData.urgent,
        status: isEditing ? formData.status : 'ACTIVE',
      };

      if (isEditing) {
        await httpClient.put(API_ENDPOINTS.UPDATE_JOB(jobId), jobData);
      } else {
        await httpClient.post(API_ENDPOINTS.POST_JOB, jobData);
      }

      await forceRefresh();

      navigate('/employer/jobs', {
        state: { message: isEditing ? 'Job updated successfully!' : 'Job posted successfully!', type: 'success' },
      });
    } catch (error) {
      console.error('Error posting job:', error);
      setErrors({
        general: error.response?.data?.message || 'Failed to post job. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoadingJob) {
    return (
      <div className="page-shell">
        <div className="container-page max-w-4xl space-y-6">
          <div className="skeleton h-10 w-64" />
          <div className="skeleton h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isEmployer) {
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <EmptyState
            icon={ShieldAlert}
            title={!isAuthenticated ? 'Please log in' : 'Access denied'}
            description={
              !isAuthenticated
                ? 'You need to be logged in to post jobs.'
                : 'This page is only available for employers.'
            }
            actionLabel="Go home"
            actionTo="/"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container-page max-w-4xl">
        <PageHeader
          eyebrow="Employer Workspace"
          backTo="/employer/jobs"
          backLabel="Back to My Jobs"
          title={isEditing ? 'Edit Job Posting' : 'Post a New Job'}
          description={
            isEditing
              ? 'Update your job posting details.'
              : `Find the right candidate for ${user?.company || 'your team'}.`
          }
        />

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="job-title" className="field-label">Job Title *</label>
                <input
                  id="job-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`field ${errors.title ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="e.g., Senior Software Engineer"
                />
                {errors.title && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.title}</p>}
              </div>

              <div>
                <label htmlFor="job-location" className="field-label">Location *</label>
                <input
                  id="job-location"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`field ${errors.location ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="e.g., San Francisco, CA"
                />
                {errors.location && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.location}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="job-description" className="field-label">Job Description *</label>
              <textarea
                id="job-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={6}
                className={`field resize-y ${errors.description ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="Describe the role, responsibilities, and what you're looking for..."
              />
              {errors.description && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.description}</p>}
            </div>

            {/* Job Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div>
                <label htmlFor="job-type" className="field-label">Job Type</label>
                <select id="job-type" name="jobType" value={formData.jobType} onChange={handleChange} className="field">
                  {jobTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="work-type" className="field-label">Work Type</label>
                <select id="work-type" name="workType" value={formData.workType} onChange={handleChange} className="field">
                  {workTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="job-category" className="field-label">Category</label>
                <select id="job-category" name="category" value={formData.category} onChange={handleChange} className="field">
                  {categories.map(category => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="experience-level" className="field-label">Experience Level</label>
                <select id="experience-level" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="field">
                  {experienceLevels.map(level => <option key={level} value={level}>{level}</option>)}
                </select>
              </div>
            </div>

            {/* Salary Range */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div>
                <label htmlFor="salary-min" className="field-label">Minimum Salary *</label>
                <input
                  id="salary-min"
                  type="number"
                  name="salaryMin"
                  value={formData.salaryMin}
                  onChange={handleChange}
                  className={`field ${errors.salaryMin ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="50000"
                />
                {errors.salaryMin && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.salaryMin}</p>}
              </div>
              <div>
                <label htmlFor="salary-max" className="field-label">Maximum Salary *</label>
                <input
                  id="salary-max"
                  type="number"
                  name="salaryMax"
                  value={formData.salaryMax}
                  onChange={handleChange}
                  className={`field ${errors.salaryMax ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="80000"
                />
                {errors.salaryMax && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.salaryMax}</p>}
              </div>
              <div>
                <label htmlFor="salary-currency" className="field-label">Currency</label>
                <select id="salary-currency" name="salaryCurrency" value={formData.salaryCurrency} onChange={handleChange} className="field">
                  {currencies.map(currency => <option key={currency} value={currency}>{currency}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="salary-period" className="field-label">Period</label>
                <select id="salary-period" name="salaryPeriod" value={formData.salaryPeriod} onChange={handleChange} className="field">
                  {salaryPeriods.map(period => (
                    <option key={period} value={period}>{period.charAt(0).toUpperCase() + period.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Application Deadline */}
            <div className="max-w-xs">
              <label htmlFor="app-deadline" className="field-label">Application Deadline (Optional)</label>
              <input
                id="app-deadline"
                type="date"
                name="applicationDeadline"
                value={formData.applicationDeadline}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className="field"
              />
            </div>

            {/* Additional Options */}
            <div>
              <span className="field-label">Additional Options</span>
              <div className="mt-2 flex flex-wrap gap-5">
                {[
                  { name: 'featured', label: 'Featured Job' },
                  { name: 'urgent', label: 'Urgent Hiring' },
                  { name: 'remote', label: 'Remote Friendly' },
                ].map(opt => (
                  <label key={opt.name} className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      name={opt.name}
                      checked={formData[opt.name]}
                      onChange={handleChange}
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-800"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div>
              <span className="field-label">Requirements *</span>
              <div className="space-y-2.5">
                {formData.requirements.map((requirement, index) => (
                  <div key={index} className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={requirement}
                      onChange={(e) => handleArrayChange(index, e.target.value, 'requirements')}
                      className="field"
                      placeholder="e.g., 3+ years of React experience"
                    />
                    {formData.requirements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem(index, 'requirements')}
                        className="btn-danger-outline p-2.5"
                        aria-label="Remove requirement"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addArrayItem('requirements')}
                className="mt-2.5 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add requirement
              </button>
              {errors.requirements && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.requirements}</p>}
            </div>

            {/* Benefits */}
            <div>
              <span className="field-label">Benefits &amp; Perks *</span>
              <div className="space-y-2.5">
                {formData.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={benefit}
                      onChange={(e) => handleArrayChange(index, e.target.value, 'benefits')}
                      className="field"
                      placeholder="e.g., Health insurance, Flexible hours"
                    />
                    {formData.benefits.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem(index, 'benefits')}
                        className="btn-danger-outline p-2.5"
                        aria-label="Remove benefit"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addArrayItem('benefits')}
                className="mt-2.5 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add benefit
              </button>
              {errors.benefits && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.benefits}</p>}
            </div>

            <AlertBanner variant="error" message={errors.general} />

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end dark:border-slate-800">
              <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {isEditing ? 'Updating job...' : 'Posting job...'}
                  </>
                ) : isEditing ? (
                  'Update job'
                ) : (
                  'Post job'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
