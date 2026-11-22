import React, { Suspense } from "react";
import { CarrierWorkspaceClient } from "@/components/carriers/CarrierWorkspaceClient";

async function CarrierWorkspaceLoader({
  params,
}: {
  params: Promise<{ carrierSlug: string }>;
}) {
  const { carrierSlug } = await params;
  return <CarrierWorkspaceClient carrierSlug={carrierSlug} />;
}

export default function CarrierWorkspacePage({
  params,
}: {
  params: Promise<{ carrierSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#121418] p-6">
          <div className="h-24 rounded-2xl bg-[#1A1D24] border border-[#262A34] animate-pulse" />
        </div>
      }
    >
      <CarrierWorkspaceLoader params={params} />
    </Suspense>
  );
}
