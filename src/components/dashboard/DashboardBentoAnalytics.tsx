"use client";

import React, { useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, Truck } from "lucide-react";

const emptySubscribe = () => () => {};

const REVENUE_VS_BANK_PROFIT_DATA = [
  { period: "S1 Oct", codRevenueMad: 142_000, verifiedBankProfitMad: 41_200 },
  { period: "S2 Oct", codRevenueMad: 168_500, verifiedBankProfitMad: 49_800 },
  { period: "S3 Oct", codRevenueMad: 159_200, verifiedBankProfitMad: 46_400 },
  { period: "S4 Oct", codRevenueMad: 194_000, verifiedBankProfitMad: 58_900 },
  { period: "S1 Nov", codRevenueMad: 212_400, verifiedBankProfitMad: 64_100 },
  { period: "S2 Nov", codRevenueMad: 238_800, verifiedBankProfitMad: 72_600 },
];

const CARRIER_SHARE_DATA = [
  { name: "Ozon Express", value: 48, color: "#C1E8FF" },
  { name: "Cathedis", value: 31, color: "#7DA0CA" },
  { name: "Aramex", value: 21, color: "#5483B3" },
];

export function DashboardBentoAnalytics({
  isPrivacyMode = false,
}: {
  isPrivacyMode?: boolean;
}) {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 8 Cols: Area Chart (COD Revenue vs Verified Bank Net Profit) */}
      <div className="lg:col-span-8 rounded-2xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#C1E8FF] flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#10B981]" />
              <span>إيرادات COD مقابل الربح البنكي الصافي المؤكد (MAD)</span>
            </h3>
            <p className="text-xs text-[#7DA0CA] mt-0.5">
              مقارنة أسبوعية بين المبيعات المحصلة والسيولة الصافية المؤكدة بـ Virement PDF
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-[#7DA0CA]">
              <span className="h-2 w-2 rounded-full bg-[#7DA0CA]" />
              COD Revenue
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#10B981]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Verified Bank Net Profit
            </span>
          </div>
        </div>

        <div className={`h-64 w-full ${isPrivacyMode ? "blur-sm select-none" : ""}`}>
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={REVENUE_VS_BANK_PROFIT_DATA}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="bentoCodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7DA0CA" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7DA0CA" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="bentoBankGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="period"
                  stroke="#7DA0CA"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="codRevenueMad"
                  stroke="#7DA0CA"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#021024",
                    borderColor: "rgba(84, 131, 179, 0.4)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "#C1E8FF",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="codRevenueMad"
                  name="COD Revenue (MAD)"
                  stroke="#7DA0CA"
                  strokeWidth={2}
                  fill="url(#bentoCodGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="verifiedBankProfitMad"
                  name="Verified Bank Net Profit (MAD)"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#bentoBankGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-xl bg-[#021024]/60 animate-pulse" />
          )}
        </div>
      </div>

      {/* Right 4 Cols: Carrier Share Donut Chart */}
      <div className="lg:col-span-4 rounded-2xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-5 flex flex-col justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#C1E8FF] flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#7DA0CA]" />
            <span>حصة شركات التوصيل (Carrier Share)</span>
          </h3>
          <p className="text-xs text-[#7DA0CA] mt-0.5">
            توزيع الطرود المرسلة عبر الشركاء النشطين
          </p>
        </div>

        <div className="h-44 w-full">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CARRIER_SHARE_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {CARRIER_SHARE_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#021024",
                    borderColor: "rgba(84, 131, 179, 0.4)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "#C1E8FF",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-xl bg-[#021024]/60 animate-pulse" />
          )}
        </div>

        <div className="space-y-2 text-xs font-mono tabular-nums">
          {CARRIER_SHARE_DATA.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 px-3 py-2"
            >
              <span className="inline-flex items-center gap-2 text-slate-200 font-sans font-semibold">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-mono font-black text-[#C1E8FF]">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
