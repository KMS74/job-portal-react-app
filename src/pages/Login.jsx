import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  BriefcaseBusiness,
  ChevronDown,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AlertBanner from "../components/ui/AlertBanner";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    userType: "jobSeeker",
  });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login(
      formData.email,
      formData.password,
      formData.userType
    );

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const fillDemoCredentials = (type) => {
    if (type === "employer") {
      setFormData({
        email: "sanjana@gmail.com",
        password: "EazyBytes@1803",
        userType: "employer",
      });
    } else if (type === "admin") {
      setFormData({
        email: "admin@gmail.com",
        password: "EazyBytes@1803",
        userType: "admin",
      });
    } else {
      setFormData({
        email: "john@gmail.com",
        password: "EazyBytes@1803",
        userType: "jobSeeker",
      });
    }
  };

  return (
    <div className="page-shell relative isolate flex items-center justify-center overflow-hidden px-4 py-12">
      <div className="hero-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -left-24 top-16 -z-10 h-72 w-72 rounded-full bg-primary-300/20 blur-3xl dark:bg-primary-500/10" aria-hidden="true" />
      <div className="absolute -right-24 bottom-16 -z-10 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/10" aria-hidden="true" />

      <div className="w-full max-w-md animate-fade-in-up">
        <div className="card p-7 shadow-xl shadow-slate-900/5 sm:p-9 dark:shadow-black/30">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-600/25">
              <BriefcaseBusiness className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Sign in to your JobPortal account
            </p>
          </div>

          <div className="mb-6">
            <button
              type="button"
              onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              className="flex w-full items-center justify-between rounded-xl border border-primary-200 bg-primary-50/70 px-3.5 py-2.5 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100/70 dark:border-primary-900/60 dark:bg-primary-950/40 dark:text-primary-300 dark:hover:bg-primary-950/70"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {showDemoCredentials ? "Hide demo accounts" : "Try a demo account"}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showDemoCredentials ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {showDemoCredentials && (
              <div className="animate-fade-in mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <button
                  type="button"
                  onClick={() => fillDemoCredentials("jobSeeker")}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-primary-700"
                >
                  <User className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white">Job Seeker</div>
                    <div className="truncate text-slate-500 dark:text-slate-400">john@gmail.com / EazyBytes@1803</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoCredentials("employer")}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-700"
                >
                  <BriefcaseBusiness className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white">Employer</div>
                    <div className="truncate text-slate-500 dark:text-slate-400">sanjana@gmail.com / EazyBytes@1803</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoCredentials("admin")}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white">Admin</div>
                    <div className="truncate text-slate-500 dark:text-slate-400">admin@gmail.com / EazyBytes@1803</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="field-label">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="field pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="field pl-10"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <AlertBanner variant="success" message={successMessage} onDismiss={() => setSuccessMessage("")} />
            <AlertBanner variant="error" message={error} onDismiss={() => setError("")} />

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
              >
                Create account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
