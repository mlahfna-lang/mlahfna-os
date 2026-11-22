import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-transparent p-6 lg:p-8">
      <DashboardSkeleton />
    </div>
  );
}
