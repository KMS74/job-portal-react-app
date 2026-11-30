import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub, faInstagram, faLinkedinIn, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { useAuth } from "../context/AuthContext";

const socialLinks = [
  { href: "https://twitter.com/jobportal", label: "X (Twitter)", icon: faXTwitter },
  { href: "https://linkedin.com/company/jobportal", label: "LinkedIn", icon: faLinkedinIn },
  { href: "https://github.com/jobportal", label: "GitHub", icon: faGithub },
  { href: "https://instagram.com/jobportal", label: "Instagram", icon: faInstagram },
];

const Footer = () => {
  const { isAuthenticated, isJobSeeker, isEmployer, isAdmin } = useAuth();

  const columns = [
    {
      title: "Explore",
      links: [
        { to: "/jobs", label: "Browse jobs" },
        { to: "/companies", label: "Explore companies" },
        ...(isJobSeeker
          ? [
              { to: "/applied-jobs", label: "Applied jobs" },
              { to: "/saved-jobs", label: "Saved jobs" },
            ]
          : []),
        ...(!isAuthenticated ? [{ to: "/register", label: "Create an account" }] : []),
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Administration",
            links: [
              { to: "/admin", label: "Admin dashboard" },
              { to: "/admin/users", label: "User management" },
              { to: "/admin/companies", label: "Company management" },
            ],
          },
        ]
      : !isAuthenticated || isEmployer
        ? [
            {
              title: "For employers",
              links: [
                { to: "/post-job", label: "Post a job" },
                { to: "/employer/jobs", label: "Manage postings" },
                ...(!isAuthenticated ? [{ to: "/register", label: "Employer sign up" }] : []),
              ],
            },
          ]
        : [
            {
              title: "Account",
              links: [
                { to: "/profile", label: "My profile" },
                { to: "/applied-jobs", label: "My applications" },
                { to: "/saved-jobs", label: "Bookmarks" },
              ],
            },
          ]),
    {
      title: "Support",
      links: [
        { to: "/contact", label: "Contact us" },
        ...(!isAuthenticated ? [{ to: "/login", label: "Log in" }] : []),
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2" aria-label="JobPortal home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
                Job<span className="text-primary-600 dark:text-primary-400">Portal</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
              Your trusted partner in finding the right career opportunity. Connect with great employers and build your
              professional future with confidence.
            </p>
            <ul className="mt-6 flex gap-2">
              {socialLinks.map(({ href, label, icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-primary-300 hover:text-primary-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-primary-700 dark:hover:text-primary-400"
                  >
                    <FontAwesomeIcon icon={icon} className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">{column.title}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-600 transition-colors hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
          <p>Made for job seekers worldwide.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
