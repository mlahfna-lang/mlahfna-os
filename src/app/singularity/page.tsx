import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/components/singularity/OmegaSingularityServerView";

export default function SingularityPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={11} />
    </Suspense>
  );
}
