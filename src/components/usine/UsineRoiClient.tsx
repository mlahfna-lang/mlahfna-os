"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Factory,
  TrendingUp,
  DollarSign,
  Layers,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { UsineRoiPayload } from "@/app/api/usine/roi/route";

export interface UsineRoiClientProps {
  initialData: UsineRoiPayload;
}

export function UsineRoiClient({ initialData }: UsineRoiClientProps) {
  const [data, setData] = useState<UsineRoiPayload>(initialData);
  const [loading, setLoading] = useState(false);

  const refreshRoi = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/usine/roi", { cache: "no-store" });
      const json = (await res.json()) as {
        success: boolean;
        data?: UsineRoiPayload;
      };
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch {
      // Keep current snapshot on transient error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshRoi();
  }, []);

  const marginPct =
    data.totalRevenueMad > 0
      ? ((data.netProfitMad / data.totalRevenueMad) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="min-h-screen bg-[#021024] text-[#C1E8FF] space-y-6 pb-16">
      {/* Header */}
      <header className="rounded-2xl bg-[#052659]/90 border border-[#5483B3]/35 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5483B3]/25 border border-[#7DA0CA]/40 px-3 py-1 text-xs font-bold text-[#C1E8FF]">
              <TrendingUp className="h-3.5 w-3.5 text-[#C1E8FF]" />
              <span>عائد المصنع ROI • Usine Cost & Ledger Analytics</span>
            </span>
            <span className="font-mono tabular-nums text-xs text-[#10B981] border border-[#10B981]/35 bg-[#10B981]/10 rounded-full px-2.5 py-0.5">
              هامش الربح الصافي: {marginPct}%
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#FFFFFF] tracking-tight">
            عائد المصنع وتحليل التكلفة مقابل الإيرادات (Factory ROI)
          </h1>
          <p className="text-xs text-[#7DA0CA]">
            متصل مباشرة بـ <code className="font-mono">usine_cost_analysis</code> و{" "}
            <code className="font-mono">financial_ledger</code> لجميع العلامات السبع
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/usine"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#021024]/70 hover:bg-[#5483B3]/25 border border-[#7DA0CA]/35 px-3.5 py-2 text-xs font-bold text-[#C1E8FF] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>العودة إلى المصنع (Usine)</span>
          </Link>
          <button
            type="button"
            onClick={refreshRoi}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-3.5 py-2 text-xs font-bold text-[#021024] transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث البيانات</span>
          </button>
        </div>
      </header>

      {/* 3 Required KPI Cards: Total Production Cost (MAD), Total Revenue (MAD), Net Profit (MAD) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#052659]/85 border border-[#5483B3]/35 p-5 space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7DA0CA]">
              إجمالي تكلفة الإنتاج (Total Production Cost)
            </span>
            <Layers className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div
            dir="ltr"
            className="text-2xl font-extrabold font-mono tabular-nums text-[#F59E0B]"
          >
            {data.totalProductionCostMad.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}{" "}
            MAD
          </div>
          <p className="text-[11px] text-[#7DA0CA]">
            المواد الأولية + أجور القطع + المصاريف الصناعية
          </p>
        </div>

        <div className="rounded-2xl bg-[#052659]/85 border border-[#5483B3]/35 p-5 space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7DA0CA]">
              إجمالي الإيرادات (Total Revenue)
            </span>
            <DollarSign className="h-4 w-4 text-[#C1E8FF]" />
          </div>
          <div
            dir="ltr"
            className="text-2xl font-extrabold font-mono tabular-nums text-[#FFFFFF]"
          >
            {data.totalRevenueMad.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}{" "}
            MAD
          </div>
          <p className="text-[11px] text-[#7DA0CA]">
            مبيعات دفعات الإنتاج عبر العلامات السبع
          </p>
        </div>

        <div className="rounded-2xl bg-[#052659]/85 border border-[#10B981]/40 p-5 space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7DA0CA]">
              صافي الربح المحقق (Net Profit)
            </span>
            <Factory className="h-4 w-4 text-[#10B981]" />
          </div>
          <div
            dir="ltr"
            className={`text-2xl font-extrabold font-mono tabular-nums ${
              data.netProfitMad >= 0 ? "text-[#10B981]" : "text-[#EF4444]"
            }`}
          >
            {data.netProfitMad.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}{" "}
            MAD
          </div>
          <p className="text-[11px] text-[#7DA0CA]">
            الإيرادات مطروحاً منها تكلفة التصنيع الكاملة
          </p>
        </div>
      </section>

      {/* Recharts Bar Chart: Cost vs. Revenue per Brand */}
      <section className="rounded-2xl bg-[#052659]/85 border border-[#5483B3]/35 p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#FFFFFF]">
              Cost vs. Revenue per Brand (التكلفة مقابل الإيرادات لكل علامة — MAD)
            </h2>
            <p className="text-xs text-[#7DA0CA]">
              مقارنة مباشرة بين تكلفة الإنتاج وإيرادات كل براند بالدرهم المغربي
            </p>
          </div>
        </div>

        <div className="h-80 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.brandComparison}
              margin={{ top: 12, right: 20, left: 10, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(125,160,202,0.18)" />
              <XAxis
                dataKey="brand"
                stroke="#C1E8FF"
                tick={{ fill: "#C1E8FF", fontSize: 12, fontWeight: 700 }}
              />
              <YAxis
                stroke="#7DA0CA"
                tick={{ fill: "#7DA0CA", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#021024",
                  borderColor: "#5483B3",
                  borderRadius: "12px",
                  color: "#C1E8FF",
                }}
              />
              <Legend />
              <Bar
                dataKey="costMad"
                name="Production Cost (MAD)"
                fill="#F59E0B"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="revenueMad"
                name="Revenue (MAD)"
                fill="#5483B3"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="netProfitMad"
                name="Net Profit (MAD)"
                fill="#10B981"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
