import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({
  page,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  itemLabel = 'items',
}) => {
  if (totalPages <= 1 && !onPageSizeChange) return null;

  const start = totalElements === 0 ? 0 : page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalElements);

  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
        {typeof totalElements === 'number' && (
          <span className="tabular">
            Showing <strong className="font-semibold text-slate-900 dark:text-white">{start}–{end}</strong> of{' '}
            <strong className="font-semibold text-slate-900 dark:text-white">{totalElements}</strong> {itemLabel}
          </span>
        )}
        {onPageSizeChange && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Per page</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 0}
            className="btn-secondary px-2.5 py-1.5 text-xs"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>
          <span className="tabular px-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Page {page + 1} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page + 1 >= totalPages}
            className="btn-secondary px-2.5 py-1.5 text-xs"
            aria-label="Next page"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Pagination;
