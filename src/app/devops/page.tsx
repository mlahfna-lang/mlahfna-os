import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { DEVOPS_MAINTENANCE_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "DevOps & Infrastructure Health | MLAHFNA OS",
  description: "Real-time Docker container health, automated PostgreSQL hourly PITR backups, error tracking on localhost:3000, and Redis cache telemetry.",
};

export default function DevopsPage() {
  return <PillarModuleView pillar={DEVOPS_MAINTENANCE_DATA} />;
}
