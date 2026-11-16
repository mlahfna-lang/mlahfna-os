"use client";

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement du tableau de bord..."
      className="space-y-6 animate-pulse"
    >
      {/* Top KPI Skeleton Grid (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 rounded bg-slate-800" />
              <div className="h-10 w-10 rounded-xl bg-slate-800" />
            </div>
            <div className="h-8 w-36 rounded bg-slate-800" />
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="h-4 w-16 rounded bg-slate-800" />
              <div className="h-3 w-24 rounded bg-slate-800" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content 2-Column Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
          <div className="h-5 w-48 rounded bg-slate-800" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((cls) => (
              <div
                key={cls}
                className="h-20 rounded-xl bg-slate-950 border border-slate-800/80 p-3 space-y-2"
              >
                <div className="h-3 w-16 rounded bg-slate-800" />
                <div className="h-5 w-12 rounded bg-slate-800" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
          <div className="h-5 w-40 rounded bg-slate-800" />
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 rounded-xl bg-slate-950 border border-slate-800/80 p-3 flex items-center justify-between"
            >
              <div className="h-3.5 w-32 rounded bg-slate-800" />
              <div className="h-3.5 w-12 rounded bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
