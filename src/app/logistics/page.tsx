import { LogisticsHub } from "@/features/logistics/components/LogisticsHub";
import { OzonExpressWorkspace } from "@/components/logistics/OzonExpressWorkspace";

export const metadata = {
  title: "Global Supply Chain & Logistics Hub | MLAHFNA OS",
  description: "Ozon Express API integration, 4-step BL workflow, and domestic courier dispatch.",
};

export default function LogisticsPage() {
  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6">
      <OzonExpressWorkspace />
      <LogisticsHub />
    </div>
  );
}
