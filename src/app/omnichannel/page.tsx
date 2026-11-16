import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/features/singularity/components/OmegaSingularityServerView";

export default function OmnichannelPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={6} />
    </Suspense>
  );
}
