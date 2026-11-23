import { ContainersHubClient } from "@/components/supply-chain/ContainersHubClient";

export const metadata = {
  title: "الحاويات والكراتين الذكية | MLAHFNA OS",
  description:
    "Pre-ship container & air-freight planner, MONO/MIXED carton builder, carton QR/Barcode label printer, landed-cost manager, and arrival scan-in receiving.",
};

export default function ContainersPage() {
  return <ContainersHubClient />;
}
