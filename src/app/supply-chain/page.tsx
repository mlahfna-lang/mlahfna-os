import { ContainersHubClient } from "@/components/supply-chain/ContainersHubClient";

export const metadata = {
  title: "الحاويات وسلسلة الإمداد | MLAHFNA OS",
  description:
    "Maritime container tracking from Ningbo Port to Tanger-Med, customs DUM clearance, Server PDF Vault, Container-Born SKUs, and Landed Cost ROI.",
};

export default function SupplyChainPage() {
  return <ContainersHubClient />;
}
