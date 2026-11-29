import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useJobsData } from '../contexts/JobsDataContext';
import * as savedJobService from '../services/savedJobService';
import * as jobApplicationService from '../services/jobApplicationService';

const JobContext = createContext();

export const useJobs = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};

export const JobProvider = ({ children }) => {
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [postedJobs, setPostedJobs] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const { user } = useAuth();
  const { updateJobApplicationsCount } = useJobsData();

  // Load user-specific jobs data from localStorage and backend
  useEffect(() => {
    if (user) {
      // Load job seeker data
      if (user.role === 'ROLE_JOB_SEEKER') {
        // Load applied jobs & IDs from backend
        const loadAppliedJobs = async () => {
          try {
            const [idsData, pageData] = await Promise.all([
              jobApplicationService.getAppliedJobIds(),
              jobApplicationService.getMyApplications({ page: 0, size: 50 }),
            ]);
            const content = Array.isArray(pageData?.content)
              ? pageData.content
              : Array.isArray(pageData)
                ? pageData
                : [];
            const transformedApplications = content.map(app => ({
              ...(app.job || {}),
              id: app.jobId ?? app.job?.id,
              title: app.jobTitle ?? app.job?.title,
              companyId: app.companyId ?? app.job?.companyId,
              companyName: app.companyName ?? app.job?.companyName,
              companyLogo: app.companyLogo ?? app.job?.companyLogo,
              appliedAt: app.appliedAt,
              status: app.status,
              applicationId: app.id,
              coverLetter: app.coverLetter
            }));
            setAppliedJobs(transformedApplications);
            setAppliedJobIds(
              Array.isArray(idsData)
                ? idsData
                : transformedApplications.filter(a => a.status !== 'WITHDRAWN').map(a => a.id)
            );
          } catch (error) {
            console.error('Error loading applied jobs from backend:', error);
            // Fallback to localStorage if backend fails
            const localAppliedJobs = localStorage.getItem(`appliedJobs_${user.userId}`);
            if (localAppliedJobs) {
              try {
                const parsed = JSON.parse(localAppliedJobs);
                setAppliedJobs(parsed);
                setAppliedJobIds(parsed.map(a => a.id));
              } catch (err) {
                console.error('Error loading applied jobs from localStorage:', err);
              }
            }
          }
        };

        // Load saved jobs & IDs from backend
        const loadSavedJobs = async () => {
          try {
            const [idsData, pageData] = await Promise.all([
              savedJobService.getSavedJobIds(),
              savedJobService.getSavedJobs({ page: 0, size: 10, sortBy: 'postedDate', sortDir: 'desc' }),
            ]);
            const content = Array.isArray(pageData?.content)
              ? pageData.content
              : Array.isArray(pageData)
                ? pageData
                : [];
            setSavedJobs(content);
            setSavedJobIds(Array.isArray(idsData) ? idsData : content.map(job => job.id));
          } catch (error) {
            console.error('Error loading saved jobs from backend:', error);
            // Fallback to localStorage if backend fails
            const localSavedJobs = localStorage.getItem(`savedJobs_${user.userId}`);
            if (localSavedJobs) {
              try {
                const parsed = JSON.parse(localSavedJobs);
                setSavedJobs(parsed);
                setSavedJobIds(parsed.map(job => job.id));
              } catch (err) {
                console.error('Error loading saved jobs from localStorage:', err);
              }
            }
          }
        };

        loadAppliedJobs();
        loadSavedJobs();
      }
      
      // Load employer data
      if (user.role === 'employer') {
        const savedPostedJobs = localStorage.getItem(`postedJobs_${user.id}`);
        const savedAllApplications = localStorage.getItem(`allApplications_${user.id}`);
        
        if (savedPostedJobs) {
          try {
            setPostedJobs(JSON.parse(savedPostedJobs));
          } catch (error) {
            console.error('Error loading posted jobs:', error);
          }
        }
        
        if (savedAllApplications) {
          try {
            setAllApplications(JSON.parse(savedAllApplications));
          } catch (error) {
            console.error('Error loading applications:', error);
          }
        }
      }
    } else {
      // Clear data when user logs out
      setAppliedJobs([]);
      setAppliedJobIds([]);
      setSavedJobs([]);
      setSavedJobIds([]);
      setPostedJobs([]);
      setAllApplications([]);
    }
  }, [user]);

  // Note: Applied jobs and saved jobs are now managed by the backend API, no need to save to localStorage

  // Save posted jobs to localStorage whenever it changes
  useEffect(() => {
    if (user && user.role === 'employer' && postedJobs.length >= 0) {
      localStorage.setItem(`postedJobs_${user.id}`, JSON.stringify(postedJobs));
    }
  }, [postedJobs, user]);

  // Save all applications to localStorage whenever it changes
  useEffect(() => {
    if (user && user.role === 'employer' && allApplications.length >= 0) {
      localStorage.setItem(`allApplications_${user.id}`, JSON.stringify(allApplications));
    }
  }, [allApplications, user]);

  const applyForJob = async (job, coverLetter = '') => {
    if (!user || user.role !== 'ROLE_JOB_SEEKER') {
      return { success: false, error: 'Only job seekers can apply for jobs' };
    }

    // Check if profile is complete
    if (!user.profileComplete) {
      return { success: false, error: 'Please complete your profile before applying for jobs', requiresProfile: true };
    }

    const isAlreadyApplied = appliedJobIds.includes(job.id);
    if (isAlreadyApplied) {
      return { success: false, error: 'You have already applied for this job' };
    }

    try {
      // Call backend API
      const application = await jobApplicationService.applyForJob(job.id, coverLetter);

      // Update local state
      const applicationData = {
        ...job,
        appliedAt: application.appliedAt,
        status: application.status,
        applicationId: application.id,
        coverLetter: application.coverLetter
      };

      setAppliedJobIds(prev => (prev.includes(job.id) ? prev : [...prev, job.id]));
      setAppliedJobs(prev => [applicationData, ...prev.filter(a => a.id !== job.id)]);

      // Update the applications count in the jobs list
      updateJobApplicationsCount(job.id, true);

      return { success: true, message: 'Application submitted successfully!' };
    } catch (error) {
      console.error('Error applying for job:', error);
      return {
        success: false,
        error: error.response?.data?.errorMessage || error.response?.data?.message || 'Failed to apply for job',
      };
    }
  };

  const saveJob = async (job) => {
    if (!user || user.role !== 'ROLE_JOB_SEEKER') {
      return { success: false, error: 'Only job seekers can save jobs' };
    }

    const isAlreadySaved = savedJobIds.includes(job.id);
    if (isAlreadySaved) {
      return { success: false, error: 'Job is already saved' };
    }

    try {
      // Call backend API
      await savedJobService.saveJob(job.id);

      // Update local state
      setSavedJobIds(prev => (prev.includes(job.id) ? prev : [...prev, job.id]));
      setSavedJobs(prev => (prev.some(j => j.id === job.id) ? prev : [job, ...prev]));
      return { success: true, message: 'Job saved successfully!' };
    } catch (error) {
      console.error('Error saving job:', error);
      return { success: false, error: error.response?.data?.message || 'Failed to save job' };
    }
  };

  const unsaveJob = async (jobId) => {
    if (!user || user.role !== 'ROLE_JOB_SEEKER') {
      return { success: false, error: 'Only job seekers can unsave jobs' };
    }

    try {
      // Call backend API
      await savedJobService.unsaveJob(jobId);

      // Update local state
      setSavedJobIds(prev => prev.filter(id => id !== jobId));
      setSavedJobs(prev => prev.filter(job => job.id !== jobId));
      return { success: true, message: 'Job removed from saved jobs' };
    } catch (error) {
      console.error('Error unsaving job:', error);
      return { success: false, error: error.response?.data?.message || 'Failed to unsave job' };
    }
  };

  const isJobApplied = (jobId) => {
    return appliedJobIds.includes(jobId);
  };

  const isJobSaved = (jobId) => {
    return savedJobIds.includes(jobId);
  };

  const withdrawApplication = async (jobId) => {
    if (!user || user.role !== 'ROLE_JOB_SEEKER') {
      return { success: false, error: 'Only job seekers can withdraw applications' };
    }

    const isApplied = appliedJobIds.includes(jobId);
    if (!isApplied) {
      return { success: false, error: 'You have not applied for this job' };
    }

    try {
      // Call backend API
      await jobApplicationService.withdrawApplication(jobId);

      // Update local state
      setAppliedJobIds(prev => prev.filter(id => id !== jobId));
      setAppliedJobs(prev => prev.filter(job => job.id !== jobId));

      // Update the applications count in the jobs list
      updateJobApplicationsCount(jobId, false);

      return { success: true, message: 'Application withdrawn successfully!' };
    } catch (error) {
      console.error('Error withdrawing application:', error);
      return { success: false, error: error.response?.data?.message || 'Failed to withdraw application' };
    }
  };

  const getApplicationStatus = (jobId) => {
    const application = appliedJobs.find(job => job.id === jobId);
    return application?.status || null;
  };

  // Employer functions
  const postJob = (jobData) => {
    if (!user || user.role !== 'employer') {
      return { success: false, error: 'Only employers can post jobs' };
    }

    const newJob = {
      id: Date.now(),
      ...jobData,
      company: user.company,
      companyLogo: '🏢', // Default company logo
      postedBy: user.id,
      postedDate: new Date().toISOString(),
      applicationsCount: 0,
      featured: false,
      urgent: false
    };

    // Add to employer's personal job list
    setPostedJobs(prev => [...prev, newJob]);

    // Add to global jobs storage so it appears in main listings
    const existingGlobalJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
    localStorage.setItem('globalPostedJobs', JSON.stringify([...existingGlobalJobs, newJob]));

    return { success: true, message: 'Job posted successfully!', job: newJob };
  };

  const updateJob = (jobId, updates) => {
    if (!user || user.role !== 'employer') {
      return { success: false, error: 'Only employers can update jobs' };
    }

    setPostedJobs(prev => 
      prev.map(job => 
        job.id === jobId ? { ...job, ...updates } : job
      )
    );
    return { success: true, message: 'Job updated successfully!' };
  };

  const deleteJob = (jobId) => {
    if (!user || user.role !== 'employer') {
      return { success: false, error: 'Only employers can delete jobs' };
    }

    // Remove from employer's personal job list
    setPostedJobs(prev => prev.filter(job => job.id !== jobId));

    // Remove from global jobs storage
    const existingGlobalJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
    const updatedGlobalJobs = existingGlobalJobs.filter(job => job.id !== jobId);
    localStorage.setItem('globalPostedJobs', JSON.stringify(updatedGlobalJobs));

    return { success: true, message: 'Job deleted successfully!' };
  };

  const getJobApplications = (jobId) => {
    const globalApplications = JSON.parse(localStorage.getItem('globalApplications') || '[]');
    return globalApplications.filter(app => app.jobId === parseInt(jobId));
  };

  const updateApplicationStatus = (applicationId, status) => {
    if (!user || user.role !== 'employer') {
      return { success: false, error: 'Only employers can update application status' };
    }

    // Update global applications
    const globalApplications = JSON.parse(localStorage.getItem('globalApplications') || '[]');
    const updatedApplications = globalApplications.map(app => 
      app.applicationId === applicationId 
        ? { ...app, applicant: { ...app.applicant, status } }
        : app
    );
    localStorage.setItem('globalApplications', JSON.stringify(updatedApplications));

    return { success: true, message: 'Application status updated!' };
  };

  // Get all jobs (static + posted) - synchronous helper
  const getAllJobsSync = (staticJobs) => {
    const globalPostedJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
    return [...staticJobs, ...globalPostedJobs];
  };

  const getJobByIdSync = (jobId, staticJobs) => {
    // Check static jobs first
    const staticJob = staticJobs.find(job => job.id === parseInt(jobId));
    if (staticJob) return staticJob;

    // Check posted jobs
    const globalPostedJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
    return globalPostedJobs.find(job => job.id === parseInt(jobId));
  };

  const value = {
    // Job seeker functionality
    appliedJobs,
    savedJobs,
    applyForJob,
    saveJob,
    unsaveJob,
    isJobApplied,
    isJobSaved,
    withdrawApplication,
    getApplicationStatus,
    totalAppliedJobs: appliedJobIds.length,
    totalSavedJobs: savedJobIds.length,

    // Employer functionality
    postedJobs,
    postJob,
    updateJob,
    deleteJob,
    getJobApplications,
    updateApplicationStatus,
    totalPostedJobs: postedJobs.length,

    // Global job helpers
    getAllJobsSync,
    getJobByIdSync
  };

  return (
    <JobContext.Provider value={value}>
      {children}
    </JobContext.Provider>
  );
};