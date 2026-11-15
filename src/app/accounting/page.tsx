import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { OmegaSingularityServerView } from "@/components/singularity/OmegaSingularityServerView";

export default function AccountingPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OmegaSingularityServerView defaultPillarTab={5} />
    </Suspense>
  );
}
