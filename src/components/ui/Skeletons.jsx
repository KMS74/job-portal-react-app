export const CardSkeleton = ({ count = 6, className = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3' }) => (
  <div className={className} aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="card p-6">
        <div className="flex items-center gap-3">
          <div className="skeleton h-12 w-12 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-4/5" />
        </div>
        <div className="mt-5 flex gap-2">
          <div className="skeleton h-6 w-20 rounded-full" />
          <div className="skeleton h-6 w-24 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export const ListRowSkeleton = ({ count = 4 }) => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="skeleton h-12 w-12 shrink-0 rounded-xl" />
            <div className="space-y-2">
              <div className="skeleton h-5 w-48" />
              <div className="skeleton h-3.5 w-36" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="skeleton h-8 w-24 rounded-xl" />
            <div className="skeleton h-8 w-24 rounded-xl" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 6, columns = 5 }) => (
  <div className="table-shell" aria-busy="true" aria-label="Loading table">
    <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, idx) => (
          <div key={idx} className="skeleton h-3.5 w-20" />
        ))}
      </div>
    </div>
    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="grid gap-4 px-6 py-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <div key={colIdx} className="skeleton h-4 w-full max-w-[10rem]" />
          ))}
        </div>
      ))}
    </div>
  </div>
);
