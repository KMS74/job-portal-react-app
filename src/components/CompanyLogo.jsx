import { useState } from "react";

const sizes = {
  sm: "h-10 w-10 rounded-lg text-base",
  md: "h-12 w-12 rounded-xl text-lg",
  lg: "h-16 w-16 rounded-2xl text-2xl",
};

/** Company logo with a graceful letter-avatar fallback when the image is missing or fails to load. */
const CompanyLogo = ({ src, name = "", size = "md", className = "" }) => {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-white font-bold text-primary-600 dark:border-slate-700 dark:bg-slate-800 dark:text-primary-400 ${sizes[size]} ${className}`}
    >
      {showImage ? (
        <img src={src} alt={`${name} logo`} className="h-full w-full object-contain p-1.5" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden="true">{name.charAt(0).toUpperCase() || "?"}</span>
      )}
    </div>
  );
};

export default CompanyLogo;
