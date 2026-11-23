import { ContainerTreeWms } from "@/features/wms/components/ContainerTreeWms";
import { Layers, Package, QrCode, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "مستودعات ورفوف FIFO | MLAHFNA OS",
  description:
    "إدارة المستودعات، رفوف FIFO، استلام الكراتين، والتحويلات المخزنية بين الفروع.",
};

export default function WmsPage() {
  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-white font-sans leading-relaxed p-4 sm:p-6 space-y-5">
      {/* Clean Executive Header */}
      <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#690C25] to-[#B51A2B] border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">
                مستودعات ورفوف FIFO
              </h1>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#10B981] tabular-nums"
              >
                FIFO • WMS • QR
              </span>
            </div>
            <p className="text-xs text-white/65 mt-0.5">
              تنظيم المستودعات المربوطة بالبراندات، تتبع الرفوف بنظام الأقدم أولاً (`FIFO`)، والتحويلات المعتمدة بين الفروع
            </p>
          </div>
        </div>
      </div>

      {/* Streamlined 4-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/70">المستودعات النشطة</p>
            <p dir="ltr" className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
              3
            </p>
            <p className="text-[11px] text-[#10B981] mt-0.5">الدار البيضاء • العيون • مراكش</p>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
            <Layers className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/70">رفوف FIFO المفعلة</p>
            <p dir="ltr" className="text-2xl font-bold font-mono text-[#FFA586] mt-1 tabular-nums">
              24
            </p>
            <p dir="ltr" className="text-[11px] font-mono text-white/60 mt-0.5 tabular-nums">
              RACK-A1 ➔ RACK-D4
            </p>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#FFA586]/15 border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <QrCode className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/70">الوحدات المتاحة بالرفوف</p>
            <p dir="ltr" className="text-2xl font-bold font-mono text-[#10B981] mt-1 tabular-nums">
              589 <span className="text-xs font-normal text-white/65">pcs</span>
            </p>
            <p className="text-[11px] text-white/65 mt-0.5">مربوطة بمتاجر البراندات السبعة</p>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
            <Package className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/70">دقة التخصيص والتحقق</p>
            <p dir="ltr" className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
              99.4%
            </p>
            <p className="text-[11px] text-[#F59E0B] mt-0.5">بوابة Scan-to-Pack مفعلة</p>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
            <ShieldCheck className="h-5 w-5" />
          </span>
        </div>
      </div>

      <ContainerTreeWms />
    </div>
  );
}
