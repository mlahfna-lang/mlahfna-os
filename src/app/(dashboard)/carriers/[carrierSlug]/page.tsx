import React from "react";
import { CarrierWorkspaceClient } from "@/components/carriers/CarrierWorkspaceClient";

export default async function CarrierWorkspacePage({
  params,
}: {
  params: Promise<{ carrierSlug: string }>;
}) {
  const { carrierSlug } = await params;
  return <CarrierWorkspaceClient carrierSlug={carrierSlug} />;
}
