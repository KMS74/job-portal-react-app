import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';

/**
 * Apply for a job
 * @param {number} jobId - The job ID
 * @param {string} coverLetter - Optional cover letter
 */
export const applyForJob = async (jobId, coverLetter = '') => {
  try {
    const payload = coverLetter ? { coverLetter } : {};
    const response = await httpClient.post(API_ENDPOINTS.APPLY_JOB(jobId), payload);
    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error applying for job:', error);
    throw error;
  }
};

/**
 * Withdraw an application
 * @param {number} jobId - The job ID
 */
export const withdrawApplication = async (jobId) => {
  try {
    const response = await httpClient.patch(API_ENDPOINTS.WITHDRAW_APPLICATION(jobId));
    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error withdrawing application:', error);
    throw error;
  }
};

/**
 * Get paginated applications for the current user
 */
export const getMyApplications = async ({
  page = 0,
  size = 10,
  sortBy = 'appliedAt',
  sortDir = 'desc',
  status,
} = {}) => {
  try {
    const params = {
      page,
      size,
      sort: `${sortBy},${sortDir}`,
      ...(status ? { status } : {}),
    };
    const response = await httpClient.get(API_ENDPOINTS.MY_APPLICATIONS, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }
};

/**
 * Get all applied job IDs for the current user (lightweight)
 */
export const getAppliedJobIds = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.APPLIED_JOB_IDS);
    return response.data;
  } catch (error) {
    console.error('Error fetching applied job IDs:', error);
    throw error;
  }
};

/**
 * Check if user has applied for a job
 * @param {number} jobId - The job ID
 */
export const hasApplied = async (jobId) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.CHECK_APPLIED(jobId));
    return response.data;
  } catch (error) {
    console.error('Error checking if applied:', error);
    return false;
  }
};

/**
 * Get paginated and sorted applications for a specific job (Employer)
 * @param {number} jobId - The job ID
 * @param {Object} [options]
 */
export const getApplicationsByJob = async (
  jobId,
  { page = 0, size = 10, sortBy = 'appliedAt', sortDir = 'desc', status } = {}
) => {
  try {
    const params = {
      page,
      size,
      sort: `${sortBy},${sortDir}`,
      ...(status ? { status } : {}),
    };
    const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_JOB_APPLICATIONS(jobId), { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching job applications:', error);
    throw error;
  }
};

/**
 * Get paginated and sorted applications for the employer's company
 * @param {Object} [options]
 */
export const getCompanyApplications = async ({
  page = 0,
  size = 10,
  sortBy = 'appliedAt',
  sortDir = 'desc',
  jobId,
  status,
} = {}) => {
  try {
    const params = {
      page,
      size,
      sort: `${sortBy},${sortDir}`,
      ...(jobId ? { jobId } : {}),
      ...(status ? { status } : {}),
    };
    const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_APPLICATIONS, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching company applications:', error);
    throw error;
  }
};

/**
 * Get full details of a single application (Employer)
 * @param {number} applicationId
 */
export const getEmployerApplicationById = async (applicationId) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.EMPLOYER_APPLICATION_BY_ID(applicationId));
    return response.data;
  } catch (error) {
    console.error('Error fetching application details:', error);
    throw error;
  }
};

/**
 * Update application status and optionally internal notes (Employer)
 * @param {number} applicationId - The application ID
 * @param {string} status - The new JobApplicationStatus
 * @param {string} [notes] - Optional internal notes
 */
export const updateApplicationStatus = async (applicationId, status, notes) => {
  try {
    const payload = notes !== undefined ? { status, notes } : { status };
    const response = await httpClient.patch(
      API_ENDPOINTS.UPDATE_APPLICATION_STATUS(applicationId),
      payload
    );
    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error updating application status:', error);
    throw error;
  }
};

/**
 * Add, update, or clear internal employer notes without changing status
 * @param {number} applicationId
 * @param {string|null} notes
 */
export const updateApplicationNotes = async (applicationId, notes) => {
  try {
    const response = await httpClient.patch(
      API_ENDPOINTS.UPDATE_APPLICATION_NOTES(applicationId),
      { notes }
    );
    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error updating application notes:', error);
    throw error;
  }
};

/**
 * Download applicant's resume binary (Employer)
 * @param {number} applicationId
 * @returns {Promise<{blob: Blob, contentType: string, filename: string|null}>}
 */
export const downloadApplicationResume = async (applicationId) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.APPLICATION_RESUME(applicationId), {
      responseType: 'blob',
    });
    const disposition = response.headers?.['content-disposition'] || '';
    const match = /filename\*?=(?:UTF-8'')?["']?([^"';\n]+)["']?/i.exec(disposition);
    return {
      blob: response.data,
      contentType: response.headers?.['content-type'] || 'application/pdf',
      filename: match ? decodeURIComponent(match[1]) : null,
    };
  } catch (error) {
    console.error('Error downloading applicant resume:', error);
    throw error;
  }
};

/**
 * Fetch applicant's profile picture binary (Employer)
 * @param {number} applicationId
 * @returns {Promise<Blob>}
 */
export const fetchApplicationProfilePicture = async (applicationId) => {
  try {
    const response = await httpClient.get(
      API_ENDPOINTS.APPLICATION_PROFILE_PICTURE(applicationId),
      { responseType: 'blob' }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching applicant profile picture:', error);
    throw error;
  }
};
