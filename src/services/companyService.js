import { API_ENDPOINTS } from "../config/api";
import httpClient from "../config/httpClient";

/**
 * Transform job data from backend to frontend structure
 */
const transformJob = (job) => {
  // Parse JSON strings for requirements and benefits
  let requirements = [];
  let benefits = [];

  try {
    requirements = job.requirements ? JSON.parse(job.requirements) : [];
  } catch  {
    console.warn("Failed to parse requirements for job:", job.id);
  }

  try {
    benefits = job.benefits ? JSON.parse(job.benefits) : [];
  } catch  {
    console.warn("Failed to parse benefits for job:", job.id);
  }

  return {
    id: job.id,
    title: job.title,
    company: job.companyName,
    companyLogo: job.companyLogo,
    companyId: job.companyId,
    location: job.location,
    workType: job.workType,
    jobType: job.jobType,
    category: job.category,
    experienceLevel: job.experienceLevel,
    salary: {
      min: parseFloat(job.salaryMin),
      max: parseFloat(job.salaryMax),
      currency: job.salaryCurrency,
      period: job.salaryPeriod,
    },
    description: job.description,
    requirements,
    benefits,
    postedDate: job.postedDate,
    applicationDeadline: job.applicationDeadline,
    applicationsCount: job.applicationsCount || 0,
    featured: job.featured || false,
    urgent: job.urgent || false,
    remote: job.remote || false,
    status: job.status,
  };
};

/**
 * Fetch all companies from the backend
 * Uses default API version (1.0) via Accept header in httpClient interceptor
 * Accept: application/vnd.eazyapp+json;v=1.0
 */
export const fetchCompanies = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.COMPANIES);
    const data = response.data;

    // Transform the backend data to match frontend structure
    return data.map((company) => ({
      id: company.id,
      name: company.name,
      logo: company.logo,
      industry: company.industry,
      size: company.size,
      rating: company.rating,
      locations: company.locations ? company.locations.split(",") : [],
      founded: company.founded,
      description: company.description,
      employees: company.employees,
      website: company.website,
      jobs: company.jobs ? company.jobs.map(transformJob) : [],
    }));
  } catch (error) {
    console.error("Error fetching companies:", error);
    throw error;
  }
};

/**
 * Fetch all companies for admin
 * Uses admin endpoint: /admin/companies
 * Uses default API version (1.0) via Accept header in httpClient interceptor
 * Accept: application/vnd.eazyapp+json;v=1.0
 */
export const fetchAdminCompanies = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.ADMIN_COMPANIES);
    const data = response.data;

    // Transform the backend data to match frontend structure
    return data.map((company) => ({
      id: company.id,
      name: company.name,
      logo: company.logo,
      industry: company.industry,
      size: company.size,
      rating: company.rating,
      locations: company.locations
        ? Array.isArray(company.locations)
          ? company.locations
          : company.locations.split(",")
        : [],
      founded: company.founded,
      description: company.description,
      employees: company.employees,
      website: company.website,
      jobs: company.jobs ? company.jobs.map(transformJob) : [],
    }));
  } catch (error) {
    console.error("Error fetching admin companies:", error);
    throw error;
  }
};

/**
 * Create a new company (admin functionality)
 * Uses admin endpoint: /admin/companies
 */
export const createCompany = async (companyData) => {
  try {
    const response = await httpClient.post(
      API_ENDPOINTS.ADMIN_COMPANIES,
      companyData
    );
    return response.data;
  } catch (error) {
    console.error("Error creating company:", error);
    throw error;
  }
};

/**
 * Update an existing company (admin functionality)
 * Uses admin endpoint: PUT /admin/companies/{id}
 */
export const updateCompany = async (id, companyData) => {
  try {
    const response = await httpClient.put(
      API_ENDPOINTS.ADMIN_COMPANY_BY_ID(id),
      companyData
    );
    return response.data;
  } catch (error) {
    console.error("Error updating company:", error);
    throw error;
  }
};

/**
 * Delete a company (admin functionality)
 * Uses admin endpoint: DELETE /admin/companies/{id}
 */
export const deleteCompany = async (id) => {
  try {
    const response = await httpClient.delete(
      API_ENDPOINTS.ADMIN_COMPANY_BY_ID(id)
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting company:", error);
    throw error;
  }
};

/**
 * Fetch all jobs from all companies
 */
export const fetchAllJobs = async () => {
  try {
    console.log("[companyService] Fetching companies...");
    const companies = await fetchCompanies();
    console.log("[companyService] Fetched companies:", companies.length);
    console.log("[companyService] Sample company:", companies[0]);

    // Flatten all jobs from all companies into a single array
    const allJobs = companies.flatMap((company) => company.jobs || []);
    console.log(
      "[companyService] Total jobs from all companies:",
      allJobs.length
    );

    return allJobs;
  } catch (error) {
    console.error("[companyService] Error fetching jobs:", error);
    throw error;
  }
};

/**
 * Fetch a single company by ID
 * Uses default API version (1.0) via Accept header in httpClient interceptor
 * Accept: application/vnd.eazyapp+json;v=1.0
 */
export const fetchCompanyById = async (id) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.COMPANY_BY_ID(id));
    const company = response.data;

    // Transform the backend data to match frontend structure
    return {
      id: company.id,
      name: company.name,
      logo: company.logo,
      industry: company.industry,
      size: company.size,
      rating: company.rating,
      locations: company.locations ? company.locations.split(",") : [],
      founded: company.founded,
      description: company.description,
      employees: company.employees,
      website: company.website,
    };
  } catch (error) {
    console.error("Error fetching company:", error);
    throw error;
  }
};

/**
 * Fetch a company by name (for detail pages that use company name in URL)
 */
export const fetchCompanyByName = async (name) => {
  try {
    const companies = await fetchCompanies();
    const company = companies.find(
      (c) =>
        c.name.toLowerCase().replace(/[^a-z0-9]/g, "") ===
        name.toLowerCase().replace(/[^a-z0-9]/g, "")
    );
    return company || null;
  } catch (error) {
    console.error("Error fetching company by name:", error);
    throw error;
  }
};
