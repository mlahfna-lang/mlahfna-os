import React from "react";
import { InventoryHubClient } from "@/components/inventory/InventoryHubClient";

export const metadata = {
  title: "قسم المخزون الذكي والـ QR | MLAHFNA OS",
  description:
    "Container-born SKUs, 4-bucket live stock, Dépotage QR reception, stock audit ledger, and Accounting valuation.",
};

export default function InventoryPage() {
  return <InventoryHubClient />;
}
