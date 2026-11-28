import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';

/**
 * Get the current user's profile
 */
export const getProfile = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.PROFILE);
    return response.data;
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
};

/**
 * Create a new user profile (POST /profile multipart/form-data)
 * @param {Object} profileData - Profile data (jobTitle, location, etc.)
 * @param {File|null} profilePicture - Profile picture file
 * @param {File|null} resume - Resume file
 */
export const createProfile = async (profileData, profilePicture, resume) => {
  try {
    const formData = new FormData();
    formData.append('profile', JSON.stringify(profileData));

    if (profilePicture) {
      formData.append('profilePicture', profilePicture);
    }

    if (resume) {
      formData.append('resume', resume);
    }

    const response = await httpClient.post(API_ENDPOINTS.UPDATE_PROFILE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
};

/**
 * Upload or replace profile picture (PUT /profile/picture)
 * @param {File} file - Image file
 */
export const uploadProfilePicture = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await httpClient.put(API_ENDPOINTS.PROFILE_PICTURE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    throw error;
  }
};

/**
 * Upload or replace resume (PUT /profile/resume)
 * @param {File} file - Resume file
 */
export const uploadResume = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await httpClient.put(API_ENDPOINTS.PROFILE_RESUME, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data?.data ?? response.data;
  } catch (error) {
    console.error('Error uploading resume:', error);
    throw error;
  }
};

/**
 * Create or update user profile.
 * Uses PUT /profile (and PUT /profile/picture, PUT /profile/resume for attachments) when updating an existing profile,
 * or POST /profile (multipart) when creating a new profile.
 * @param {Object} profileData - Profile data (jobTitle, location, etc.)
 * @param {File|null} profilePicture - Profile picture file
 * @param {File|null} resume - Resume file
 * @param {boolean} hasExistingProfile - Whether the user already has a saved profile
 */
export const updateProfile = async (
  profileData,
  profilePicture,
  resume,
  hasExistingProfile = true
) => {
  try {
    if (!hasExistingProfile) {
      return await createProfile(profileData, profilePicture, resume);
    }

    const response = await httpClient.put(API_ENDPOINTS.UPDATE_PROFILE, profileData);
    let latestProfile = response.data?.data ?? response.data;

    if (profilePicture) {
      latestProfile = await uploadProfilePicture(profilePicture);
    }

    if (resume) {
      latestProfile = await uploadResume(resume);
    }

    return latestProfile;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

/**
 * Get profile picture URL
 * Returns a blob URL that can be used in img src
 */
export const getProfilePictureUrl = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.PROFILE_PICTURE, {
      responseType: 'blob',
    });

    // Create a blob URL from the response
    return URL.createObjectURL(response.data);
  } catch (error) {
    console.error('Error fetching profile picture:', error);
    return null;
  }
};

/**
 * Download resume
 */
export const downloadResume = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.PROFILE_RESUME, {
      responseType: 'blob',
    });

    // Create a blob URL and trigger download
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading resume:', error);
    throw error;
  }
};

/**
 * Get resume as blob URL for preview
 */
export const getResumeUrl = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.PROFILE_RESUME, {
      responseType: 'blob',
    });

    return URL.createObjectURL(response.data);
  } catch (error) {
    console.error('Error fetching resume:', error);
    return null;
  }
};
