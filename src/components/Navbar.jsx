import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useJobs } from "../context/JobContext";

const primaryLinks = [
  { to: "/jobs", label: "Find Jobs" },
  { to: "/companies", label: "Companies" },
  { to: "/contact", label: "Contact" },
];

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? "bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
  }`;

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated, isEmployer, isJobSeeker, isAdmin } = useAuth();
  const { totalAppliedJobs, totalSavedJobs, totalPostedJobs } = useJobs();
  const location = useLocation();
  const navigate = useNavigate();

  // Close any open menu when the route changes.
  useEffect(() => {
    setIsMenuOpen(false);
    setShowUserMenu(false);
  }, [location.pathname]);

  // Close the user menu on outside click or Escape.
  useEffect(() => {
    if (!showUserMenu && !isMenuOpen) return;
    const handlePointer = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setShowUserMenu(false);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showUserMenu, isMenuOpen]);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    setIsMenuOpen(false);
    navigate("/", { replace: true });
  };

  const roleLabel = isAdmin ? "Admin" : isEmployer ? "Employer" : "Job Seeker";
  const roleChip = isAdmin ? "chip-danger" : isEmployer ? "chip-warning" : "chip-primary";
  const subtitle = isEmployer ? user?.company : user?.title;
  const initial = user?.name?.charAt(0).toUpperCase() || "?";

  // Role-specific account links, shared by the desktop dropdown and mobile menu.
  const accountLinks = [
    ...(isJobSeeker
      ? [
          { to: "/profile", label: "My Profile", icon: User },
          { to: "/applied-jobs", label: "Applied Jobs", icon: FileText, count: totalAppliedJobs },
          { to: "/saved-jobs", label: "Saved Jobs", icon: Heart, count: totalSavedJobs },
        ]
      : []),
    ...(isEmployer
      ? [
          { to: "/post-job", label: "Post a Job", icon: PlusCircle },
          { to: "/employer/jobs", label: "My Job Postings", icon: BriefcaseBusiness, count: totalPostedJobs },
        ]
      : []),
    ...(isAdmin
      ? [
          { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
          { to: "/admin/users", label: "Users", icon: Users },
          { to: "/admin/companies", label: "Companies", icon: Building2 },
          { to: "/admin/employers", label: "Employers", icon: BriefcaseBusiness },
          { to: "/admin/contact-messages", label: "Contact Messages", icon: Mail },
        ]
      : []),
  ];

  const renderAccountLink = (link) => {
    const { to, label, icon: Icon, count } = link;
    return (
    <Link
      key={to}
      to={to}
      role="menuitem"
      className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        location.pathname === to
          ? "bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300"
          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="flex items-center gap-3">
        <Icon className="h-4 w-4 opacity-70" aria-hidden="true" />
        {label}
      </span>
      {count > 0 && <span className="chip-neutral px-2 py-0.5">{count}</span>}
    </Link>
  );
  };

  const themeLabel = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  const avatar = (size = "h-8 w-8 text-sm") => (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-primary-600 font-bold text-white`}>
      {initial}
    </span>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <nav className="container-page" aria-label="Main">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2" aria-label="JobPortal home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm shadow-primary-600/30">
                <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
                Job<span className="text-primary-600 dark:text-primary-400">Portal</span>
              </span>
            </Link>
            <div className="hidden items-center gap-1 md:flex">
              {primaryLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={navLinkClass}>
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button onClick={toggleTheme} className="btn-ghost p-2.5" aria-label={themeLabel} title={themeLabel}>
              <ThemeIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu((open) => !open)}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  aria-haspopup="menu"
                  aria-expanded={showUserMenu}
                >
                  {avatar()}
                  <span className="max-w-[10rem] text-left">
                    <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</span>
                    {subtitle && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${showUserMenu ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {showUserMenu && (
                  <div
                    role="menu"
                    className="animate-scale-in absolute right-0 mt-2 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3 px-3 py-3">
                      {avatar("h-10 w-10")}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                      </div>
                      <span className={`${roleChip} ml-auto shrink-0`}>{roleLabel}</span>
                    </div>
                    {accountLinks.length > 0 && (
                      <div className="border-t border-slate-100 py-2 dark:border-slate-800">
                        {accountLinks.map(renderAccountLink)}
                      </div>
                    )}
                    <div className="border-t border-slate-100 pt-2 dark:border-slate-800">
                      <button
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-primary">Sign up</Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <button onClick={toggleTheme} className="btn-ghost p-2.5" aria-label={themeLabel}>
              <ThemeIcon className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              onClick={() => setIsMenuOpen((open) => !open)}
              className="btn-ghost p-2.5"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div id="mobile-navigation" className="animate-fade-in border-t border-slate-200 py-4 md:hidden dark:border-slate-800">
            <div className="space-y-1">
              {primaryLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={(state) => `block ${navLinkClass(state)} text-base`}>
                  {link.label}
                </NavLink>
              ))}
            </div>

            {isAuthenticated ? (
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="mb-3 flex items-center gap-3 px-3">
                  {avatar("h-10 w-10")}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle || user.email}</p>
                  </div>
                  <span className={`${roleChip} ml-auto`}>{roleLabel}</span>
                </div>
                <div className="space-y-1">{accountLinks.map(renderAccountLink)}</div>
                <button
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <Link to="/login" className="btn-secondary">Log in</Link>
                <Link to="/register" className="btn-primary">Sign up</Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
