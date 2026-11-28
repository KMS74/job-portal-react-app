import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';

/**
 * Get paginated and sorted saved jobs for the current user
 * @param {Object} options - Query options
 * @param {number} [options.page=0] - Zero-based page index
 * @param {number} [options.size=10] - Page size
 * @param {string} [options.sortBy='postedDate'] - Field to sort by
 * @param {string} [options.sortDir='desc'] - Sort direction ('asc' or 'desc')
 * @param {string} [options.status] - Optional job status filter (e.g. 'ACTIVE', 'CLOSED')
 */
export const getSavedJobs = async ({
  page = 0,
  size = 10,
  sortBy = 'postedDate',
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
    const response = await httpClient.get(API_ENDPOINTS.SAVED_JOBS, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching saved jobs:', error);
    throw error;
  }
};

/**
 * Get all saved job IDs for the current user (lightweight)
 */
export const getSavedJobIds = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.SAVED_JOB_IDS);
    return response.data;
  } catch (error) {
    console.error('Error fetching saved job IDs:', error);
    throw error;
  }
};

/**
 * Save a job
 * @param {number} jobId - The job ID to save
 */
export const saveJob = async (jobId) => {
  try {
    const response = await httpClient.post(API_ENDPOINTS.SAVE_JOB(jobId));
    return response.data;
  } catch (error) {
    console.error('Error saving job:', error);
    throw error;
  }
};

/**
 * Unsave a job
 * @param {number} jobId - The job ID to unsave
 */
export const unsaveJob = async (jobId) => {
  try {
    await httpClient.delete(API_ENDPOINTS.UNSAVE_JOB(jobId));
  } catch (error) {
    console.error('Error unsaving job:', error);
    throw error;
  }
};

/**
 * Check if a job is saved
 * @param {number} jobId - The job ID to check
 */
export const isJobSaved = async (jobId) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.CHECK_JOB_SAVED(jobId));
    return response.data;
  } catch (error) {
    console.error('Error checking if job is saved:', error);
    return false;
  }
};
