const STATUS_STYLES = {
  ACTIVE: 'chip-success',
  HIRED: 'chip-success',
  SHORTLISTED: 'chip-success',
  REMOTE: 'chip-success',
  OPEN: 'chip-success',
  REVIEWED: 'chip-primary',
  HYBRID: 'chip-primary',
  IN_PROGRESS: 'chip-primary',
  PENDING: 'chip-warning',
  DRAFT: 'chip-warning',
  CLOSED: 'chip-danger',
  REJECTED: 'chip-danger',
  WITHDRAWN: 'chip-neutral',
  'ON-SITE': 'chip-neutral',
};

const LABELS = {
  ACTIVE: 'Active',
  CLOSED: 'Closed',
  DRAFT: 'Draft',
  PENDING: 'Pending',
  REVIEWED: 'Reviewed',
  SHORTLISTED: 'Shortlisted',
  REJECTED: 'Rejected',
  HIRED: 'Hired',
  WITHDRAWN: 'Withdrawn',
};

const StatusBadge = ({ status, label, className = '' }) => {
  if (!status && !label) return null;
  const key = String(status || label).toUpperCase();
  const variantClass = STATUS_STYLES[key] || 'chip-neutral';
  const display = label || LABELS[key] || status;

  return <span className={`${variantClass} ${className}`}>{display}</span>;
};

export default StatusBadge;
