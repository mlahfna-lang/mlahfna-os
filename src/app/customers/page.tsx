import React from "react";
import { CustomersCrm360Client } from "@/components/customers/CustomersCrm360Client";

export const metadata = {
  title: "دليل العملاء CRM 360 | MLAHFNA OS",
  description:
    "Auto-populated CRM 360 directory aggregated from live COLIS orders across all 7 holding brands.",
};

export default function CustomersCrmPage() {
  return <CustomersCrm360Client />;
}
