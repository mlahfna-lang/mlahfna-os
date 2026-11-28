import React, { Suspense } from "react";
import { computeUsineRoiSnapshot } from "@/app/api/usine/roi/route";
import { UsineRoiClient } from "@/components/usine/UsineRoiClient";

export const metadata = {
  title: "عائد المصنع ROI | MLAHFNA OS",
  description:
    "Factory ROI analytics: Total Production Cost (MAD), Total Revenue (MAD), Net Profit (MAD), and Cost vs. Revenue per Brand Bar Chart.",
};

async function UsineRoiLoader() {
  const initialData = await computeUsineRoiSnapshot();
  return <UsineRoiClient initialData={initialData} />;
}

export default function UsineRoiPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#021024] p-6 text-[#C1E8FF] text-sm font-bold">
          جاري تحميل مؤشرات عائد المصنع (Factory ROI)...
        </div>
      }
    >
      <UsineRoiLoader />
    </Suspense>
  );
}
