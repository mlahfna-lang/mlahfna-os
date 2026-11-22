"use client";

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="جاري تحميل البيانات..."
      className="space-y-6"
    >
      {/* Top KPI Crystal Glass Skeleton Grid (4 Cards, 16px Radius) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            style={{ "--stagger-index": idx } as React.CSSProperties}
            className="crystal-card stagger-item p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="crystal-skeleton h-3.5 w-28" />
              <div className="crystal-skeleton h-10 w-10" />
            </div>
            <div className="crystal-skeleton h-8 w-36" />
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div className="crystal-skeleton h-4 w-16 crystal-pill" />
              <div className="crystal-skeleton h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content 2-Column Crystal Glass Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 crystal-card p-6 space-y-4">
          <div className="crystal-skeleton h-5 w-48" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((cls) => (
              <div
                key={cls}
                className="rounded-[12px] border border-white/10 bg-white/[0.03] p-3 space-y-2.5"
              >
                <div className="crystal-skeleton h-3 w-16" />
                <div className="crystal-skeleton h-5 w-24" />
              </div>
            ))}
          </div>
        </div>

        <div className="crystal-card p-6 space-y-3">
          <div className="crystal-skeleton h-5 w-36" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between rounded-[12px] border border-white/10 bg-white/[0.03] px-3 py-2.5"
            >
              <div className="crystal-skeleton h-3.5 w-28" />
              <div className="crystal-skeleton h-4 w-16 crystal-pill" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
