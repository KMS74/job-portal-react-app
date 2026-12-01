# JobPortal UI

A modern React + Vite frontend for the JobPortal application, built with Tailwind CSS v4 and role-based workflows for **Job Seekers**, **Employers**, and **Administrators**.

## Tech Stack

- **Framework:** React 19, React Router DOM 7
- **Build Tool:** Vite 7 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with a custom token-driven design system (`src/index.css`, `src/App.css`)
- **Icons:** `lucide-react` and FontAwesome (`@fortawesome/react-fontawesome`)
- **HTTP & State:** Axios (`src/config/httpClient.js`), React Context API (`AuthContext`, `ThemeContext`, `JobContext`, `JobsDataContext`, `CompaniesContext`)

## Features

- **Public Discovery**
  - Landing page with job search, featured jobs, and top companies
  - Filterable and sortable job listings (`/jobs`) and job details (`/jobs/:id`)
  - Company directory (`/companies`) and company profiles (`/companies/:id`)
  - Contact support form (`/contact`)
- **Job Seeker (`ROLE_JOB_SEEKER`)**
  - Profile management with avatar & resume upload (`/profile`)
  - Quick apply with optional cover letter, application tracking, and withdrawal (`/applied-jobs`)
  - Bookmarked/saved jobs with sorting and pagination (`/saved-jobs`)
- **Employer (`ROLE_EMPLOYER`)**
  - Post and edit job listings (`/post-job`, `/employer/jobs/:jobId/edit`)
  - Manage job postings with status filters, sorting, and pagination (`/employer/jobs`)
  - Review and manage job applicants (`/job-applicants/:jobId`)
- **Admin (`ROLE_ADMIN`)**
  - Admin dashboard (`/admin`)
  - Company management (`/admin/companies`)
  - Employer elevation & company assignment (`/admin/employers`)
  - User management (`/admin/users`)
  - Contact message management (`/admin/contact-messages`)
- **Theme & Design System**
  - Light and dark mode with pre-paint initialization (no flash of wrong theme) and `prefers-color-scheme` fallback
  - Shared UI primitives in `src/components/ui/` (`PageHeader`, `EmptyState`, `AlertBanner`, `Pagination`, `StatusBadge`, `Skeletons`)
  - Role-based UI visibility across navigation, job actions, and footer links

## Prerequisites

- **Node.js** 18+ and **npm**
- Running backend API (defaults to `http://localhost:8080/api`)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment (optional):**
   Create a `.env` file in `job-portal-ui/` to override the default backend API URL:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Project Structure

```text
src/
├── components/         # Shared layout, modals, cards, and ui/ primitives
│   └── ui/             # PageHeader, EmptyState, AlertBanner, Pagination, StatusBadge, Skeletons
├── config/             # API endpoints (api.js) and Axios client (httpClient.js)
├── context/            # AuthContext, JobContext, ThemeContext
├── contexts/           # CompaniesContext, JobsDataContext
├── data/               # Mock/static reference data
├── pages/              # Public, Job Seeker, Employer, and admin/ pages
├── services/           # API service modules (company, contact, applications, profile, saved jobs, users)
└── utils/              # Formatting utilities
```
