import httpClient from "../config/httpClient";
import { API_ENDPOINTS } from "../config/api";

/**
 * Fetch all users with pagination and sorting (admin functionality)
 *
 * @param {number} page - Page number (0-indexed)
 * @param {number} size - Number of users per page
 * @param {string} sortBy - Field to sort by (createdAt, name, email, mobileNumber, role.name)
 * @param {string} sortDir - Sort direction (asc or desc)
 * @returns {Promise<Object>} Spring Data Page object containing content and pagination metadata
 */
export const fetchAdminUsers = async (
  page = 0,
  size = 10,
  sortBy = "createdAt",
  sortDir = "asc"
) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.ADMIN_USERS, {
      params: {
        page,
        size,
        sort: `${sortBy},${sortDir}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching admin users:", error);
    throw error;
  }
};
