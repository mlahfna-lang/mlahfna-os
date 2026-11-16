import { ContainerTreeWms } from "@/features/wms/components/ContainerTreeWms";

export const metadata = {
  title: "Global Supply Chain & China Imports | MLAHFNA OS",
  description: "Maritime container tracking from Ningbo Port to Tanger-Med, customs DUM clearance, container-carton-item tree hierarchy, and supplier ledgers.",
};

export default function SupplyChainPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">Global Supply Chain &amp; Maritime Tracking</h1>
        <p className="text-sm text-gray-400">
          Ningbo-Zhoushan Port to Tanger-Med Terminal 2 • 14x 40ft HC Containers • Partner: Ayoub Ait Fkir
        </p>
      </div>
      <ContainerTreeWms />
    </div>
  );
}
