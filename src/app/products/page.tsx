import React from "react";
import { CatalogHubClient } from "@/components/catalog/CatalogHubClient";

export const metadata = {
  title: "قسم الكتالوج والتسعير الذكي | MLAHFNA OS",
  description:
    "Multi-brand visual catalog (MLAHFNA, MUQAM, DÔU, SABR, LE REEM, ARZI, CERVID) with Retail/Wholesale dual pricing and live net margin calculator.",
};

export default function ProductsPage() {
  return <CatalogHubClient />;
}
