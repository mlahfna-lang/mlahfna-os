import { ContainersHubClient } from "@/components/supply-chain/ContainersHubClient";

export const metadata = {
  title: "التوريد والحاويات | MLAHFNA OS",
  description:
    "Sourcing, China container imports, customs DUM/BADR vault, and smart cartons.",
};

export default function SourcingContainersPage() {
  return (
    <div className="min-h-screen bg-[#021024]">
      <ContainersHubClient />
    </div>
  );
}
