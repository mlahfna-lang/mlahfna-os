import { ContainerTreeWms } from "@/features/wms/components/ContainerTreeWms";

export const metadata = {
  title: "Distributed WMS & Dual-Approval Controls | MLAHFNA OS",
  description: "Strict First-In-First-Out (FIFO) fabric roll tracking, Maker-Checker inter-branch stock transfers, and warehouse bin location scanning.",
};

export default function WmsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">Distributed WMS &amp; Dual-Approval Control</h1>
        <p className="text-sm text-gray-400">
          Central Sapino Nouaceur to Branches (Maarif - Youssef Fassi &amp; Gueliz - Salma Bennani) • Maker-Checker Verification
        </p>
      </div>
      <ContainerTreeWms />
    </div>
  );
}
