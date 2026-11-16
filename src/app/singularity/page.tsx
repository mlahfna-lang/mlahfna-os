import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/features/singularity/components/OmegaSingularityServerView";

export default function SingularityPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={11} />
    </Suspense>
  );
}
