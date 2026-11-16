import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { FLEET_GPS_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Fleet & GPS Driver Telematics | MLAHFNA OS",
  description: "Live interactive map tracking delivery drivers across Morocco, automatic route sequencing, and fuel mileage optimization.",
};

export default function FleetPage() {
  return <PillarModuleView pillar={FLEET_GPS_DATA} />;
}
