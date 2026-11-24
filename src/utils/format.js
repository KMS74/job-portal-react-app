export const formatSalary = (salary) => {
  if (!salary || (!salary.min && !salary.max)) return "Salary not disclosed";
  const k = (value) => `$${Math.round(value / 1000)}k`;
  if (!salary.max || salary.min === salary.max) return k(salary.min || salary.max);
  return `${k(salary.min)} – ${k(salary.max)}`;
};

export const timeAgo = (dateString) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  const hours = Math.floor((Date.now() - date.getTime()) / 36e5);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months < 12 ? `${months}mo ago` : `${Math.floor(months / 12)}y ago`;
};

export const companySlug = (name = "") =>
  name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
