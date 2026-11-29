import React, { Suspense } from "react";
import { ProductDnaWorkspaceClient } from "@/components/trace/ProductDnaWorkspaceClient";

export const metadata = {
  title: "Product DNA & Traceability Graph | MLAHFNA OS",
  description: "Interactive node-based knowledge graph, immutable ledger events, AI Copilot, and manual blast-radius recall simulation.",
};

export default function ProductDnaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#021024] p-6 text-[#C1E8FF] flex items-center justify-center font-mono">
          Loading Product DNA Knowledge Graph...
        </div>
      }
    >
      <ProductDnaWorkspaceClient />
    </Suspense>
  );
}
