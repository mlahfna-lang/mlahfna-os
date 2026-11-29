import React, { Suspense } from "react";
import { UsineTabletOperatorClient } from "@/components/usine/UsineTabletOperatorClient";

export const metadata = {
  title: "وضع التابلت الميداني (Tablet Mode) | MLAHFNA OS",
  description: "واجهة تشغيل المصنع الميدانية - مسح Lot QR ذري، تسجيل إتمام المحطات، والإبلاغ عن عيوب الجودة.",
};

export default function UsineTabletPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-canvas p-6 text-brand-ice flex items-center justify-center font-bold">
          جاري تشغيل منصة المشغل الميدانية (Tablet Kiosk)...
        </div>
      }
    >
      <UsineTabletOperatorClient />
    </Suspense>
  );
}
