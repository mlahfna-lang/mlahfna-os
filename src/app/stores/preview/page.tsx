"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DynamicStorefrontRenderer } from "@/components/stores/renderer/DynamicStorefrontRenderer";
import { getDefaultStorefrontData } from "@/lib/stores/storefront-defaults";
import type { StorefrontPageData } from "@/types/storefront-builder";

function PreviewContent({ brandSlug }: { brandSlug: string }) {
  const [pageData, setPageData] = useState<StorefrontPageData>(() =>
    getDefaultStorefrontData(brandSlug)
  );

  useEffect(() => {
    // Listen for real-time postMessage events from the Visual Studio Builder
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === "STOREFRONT_PREVIEW_UPDATE") {
        const updatedData = event.data.payload as StorefrontPageData;
        if (updatedData) {
          setPageData(updatedData);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return <DynamicStorefrontRenderer data={pageData} isPreview={true} />;
}

function PreviewRouter() {
  const searchParams = useSearchParams();
  const brandSlug = searchParams.get("brand") || "mlahfna";

  return <PreviewContent key={brandSlug} brandSlug={brandSlug} />;
}

export default function StorefrontPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0B0C] flex items-center justify-center text-white font-mono text-xs">
          Loading Storefront Preview...
        </div>
      }
    >
      <PreviewRouter />
    </Suspense>
  );
}
