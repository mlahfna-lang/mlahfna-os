import React from "react";
import { ColisHubClient } from "@/components/colis/ColisHubClient";

export const metadata = {
  title: "إدارة الطلبيات الموحدة (COLIS) | MLAHFNA OS",
  description:
    "Unified 6-column orders table & Kanban workspace connected to COLIS, Delivery Carriers, and 78vw 360° Lifecycle Drawer.",
};

export default function UnifiedOrdersPage() {
  return <ColisHubClient pageTitle="إدارة الطلبيات الموحدة (COLIS)" />;
}
