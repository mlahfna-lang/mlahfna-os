import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
      <DashboardSkeleton />
    </div>
  );
}
