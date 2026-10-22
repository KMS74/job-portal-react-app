import { BriefcaseBusiness, CheckCircle2, MapPin, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const highlights = ["Curated roles from trusted companies", "Apply in minutes", "New opportunities every day"];

const Hero = () => {
  const [jobSearch, setJobSearch] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const searchParams = new URLSearchParams();
    if (jobSearch.trim()) searchParams.set("search", jobSearch.trim());
    if (location.trim()) searchParams.set("location", location.trim());
    navigate(`/jobs?${searchParams.toString()}`);
  };

  return (
    <section className="relative isolate overflow-hidden bg-slate-50 dark:bg-slate-950">
      <div className="hero-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -left-32 top-10 -z-10 h-72 w-72 rounded-full bg-primary-300/20 blur-3xl dark:bg-primary-500/10" aria-hidden="true" />
      <div className="absolute -right-24 top-24 -z-10 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/10" aria-hidden="true" />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-20 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-8 lg:pb-24 lg:pt-28">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/80 px-3.5 py-2 text-sm font-semibold text-primary-700 shadow-sm dark:border-primary-900 dark:bg-slate-900/80 dark:text-primary-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Your next opportunity starts here
          </div>
          <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-950 dark:text-white sm:text-6xl lg:text-7xl">
            Find work that feels <span className="text-primary-600 dark:text-primary-400">right.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300 sm:text-xl">
            Explore roles from ambitious teams, compare what matters, and take the next step in your career with confidence.
          </p>

          <form onSubmit={handleSearch} className="mt-9 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/8 dark:border-slate-700 dark:bg-slate-900" role="search">
            <div className="grid gap-2 lg:grid-cols-[1fr_1fr_auto]">
              <label className="group flex min-w-0 items-center gap-3 rounded-xl px-3 py-3.5 transition-colors focus-within:bg-primary-50 dark:focus-within:bg-primary-950/30">
                <Search className="h-5 w-5 shrink-0 text-slate-400 group-focus-within:text-primary-600" aria-hidden="true" />
                <span className="sr-only">Job title, skill, or company</span>
                <input type="search" value={jobSearch} onChange={(event) => setJobSearch(event.target.value)} placeholder="Job title, skill, or company" className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
              </label>
              <label className="group flex min-w-0 items-center gap-3 rounded-xl border-y border-slate-100 px-3 py-3.5 transition-colors focus-within:bg-primary-50 lg:border-x lg:border-y-0 dark:border-slate-800 dark:focus-within:bg-primary-950/30">
                <MapPin className="h-5 w-5 shrink-0 text-slate-400 group-focus-within:text-primary-600" aria-hidden="true" />
                <span className="sr-only">Location</span>
                <input type="search" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, state, or remote" className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
              </label>
              <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-primary-600/20 transition hover:bg-primary-700 focus-visible:outline-primary-600">
                <Search className="h-5 w-5" aria-hidden="true" /> Search jobs
              </button>
            </div>
          </form>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-slate-600 dark:text-slate-300">
            {highlights.map((highlight) => <li key={highlight} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />{highlight}</li>)}
          </ul>
        </div>

        <aside className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end" aria-label="Job portal benefits">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary-400/15 blur-2xl" aria-hidden="true" />
          <div className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-2xl shadow-slate-900/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/85">
            <div className="flex items-center justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-600/25"><BriefcaseBusiness className="h-6 w-6" aria-hidden="true" /></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">Updated daily</span></div>
            <p className="mt-7 text-sm font-bold uppercase tracking-[0.16em] text-slate-500">A better search</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Everything you need to make a smart move.</h2>
            <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
              <div><dt className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">50K+</dt><dd className="mt-1 text-xs font-medium text-slate-500">Open roles</dd></div>
              <div><dt className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">10K+</dt><dd className="mt-1 text-xs font-medium text-slate-500">Companies</dd></div>
              <div><dt className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">5K+</dt><dd className="mt-1 text-xs font-medium text-slate-500">Hires made</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Hero;
