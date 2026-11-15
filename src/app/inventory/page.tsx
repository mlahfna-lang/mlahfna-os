import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/components/singularity/OmegaSingularityServerView";

export default function InventoryPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={3} />
    </Suspense>
  );
}
