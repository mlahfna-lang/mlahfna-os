import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/components/singularity/OmegaSingularityServerView";

export default function PosPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={4} />
    </Suspense>
  );
}
