"use client";

import * as React from "react";
import {
  Sparkles,
  TrendingUp,
  Sliders,
  Calendar,
  Layers,
} from "lucide-react";

export function PredictiveAiCopilot() {
  // Simulator Controls
  const [metaAdSpend, setMetaAdSpend] = React.useState<number>(180000); // 180,000 MAD / month
  const [tiktokAdSpend, setTiktokAdSpend] = React.useState<number>(90000); // 90,000 MAD / month
  const retailPriceAvg = 240; // Average basket (e.g. Mlahfa 80 MAD x 3 or Selham)
  const cogsRatio = 0.32; // 32% COGS
  const expectedReturnRate = 18; // 18% COD Return Rate

  // Dynamic Simulator Computations
  const totalAdSpend = metaAdSpend + tiktokAdSpend;
  // CAC degrades slightly as spend scales
  const baseCac = 32; // 32 MAD per placed order
  const scaleDegradation = (totalAdSpend / 100000) * 1.5;
  const blendedCac = baseCac + scaleDegradation;

  const grossOrdersPlaced = Math.round(totalAdSpend / blendedCac);
  const deliveredOrders = Math.round(grossOrdersPlaced * ((100 - expectedReturnRate) / 100));
  const returnedOrders = grossOrdersPlaced - deliveredOrders;

  const grossRevenue = deliveredOrders * retailPriceAvg;
  const totalCogs = grossRevenue * cogsRatio;
  const shippingDeliveryCost = deliveredOrders * 40; // 40 MAD for successful delivery
  const returnCost = returnedOrders * 25; // 25 MAD return fee penalty
  const trackingAgentCommissions = deliveredOrders * 7.5; // 7.50 MAD Widad / tracking agent

  const totalOpex = totalAdSpend + totalCogs + shippingDeliveryCost + returnCost + trackingAgentCommissions;
  const projectedNetProfit = grossRevenue - totalOpex;
  const projectedRoas = totalAdSpend > 0 ? (grossRevenue / totalAdSpend).toFixed(2) : "0.00";

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Blended ROAS
            </span>
            <span className="text-amber-400 font-mono">Meta + TikTok</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">{projectedRoas}x</div>
          <p className="text-xs text-gray-400 mt-1">Target ROAS threshold: &gt; 2.40x</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Projected Net Profit
            </span>
            <span className="text-emerald-400 font-mono">Post-All OPEX</span>
          </div>
          <div className={`text-2xl font-bold font-mono ${projectedNetProfit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {projectedNetProfit.toLocaleString()} <span className="text-xs font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Deducts ads, COGS, returns, &amp; commissions</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              Projected Delivered
            </span>
            <span className="text-blue-400 font-mono">82% Delivery</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {deliveredOrders.toLocaleString()} <span className="text-xs text-gray-500 font-normal">Colis</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Returned parcels: {returnedOrders.toLocaleString()} colis</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              Ramadan Horizon
            </span>
            <span className="text-purple-400 font-mono">T-45 Days</span>
          </div>
          <div className="text-xl font-bold font-sans text-white">Surge +350%</div>
          <p className="text-xs text-gray-400 mt-1">Buffer: 14 containers in transit</p>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE WHAT-IF AD SPEND SIMULATOR */}
      <div className="bg-[#111827] border-2 border-amber-500/30 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              What-If Media Budget &amp; Net Profit Simulator
            </h3>
            <p className="text-xs text-gray-400">
              Drag budget sliders to dynamically project customer acquisition costs, delivery volume, and net cash margins.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400">Total Monthly Ad Budget:</span>
            <div className="text-xl font-bold font-mono text-amber-400">
              {totalAdSpend.toLocaleString()} MAD
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
          {/* Slider 1: Meta Ads */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-300 font-medium">Meta Ads (Facebook &amp; Instagram) Spend :</span>
              <span className="font-mono font-bold text-blue-400 text-sm">{metaAdSpend.toLocaleString()} MAD</span>
            </div>
            <input
              type="range"
              min="20000"
              max="500000"
              step="5000"
              value={metaAdSpend}
              onChange={(e) => setMetaAdSpend(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>20,000 MAD</span>
              <span>250,000 MAD</span>
              <span>500,000 MAD</span>
            </div>
          </div>

          {/* Slider 2: TikTok Ads */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-300 font-medium">TikTok Spark Ads Spend :</span>
              <span className="font-mono font-bold text-purple-400 text-sm">{tiktokAdSpend.toLocaleString()} MAD</span>
            </div>
            <input
              type="range"
              min="10000"
              max="300000"
              step="5000"
              value={tiktokAdSpend}
              onChange={(e) => setTiktokAdSpend(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>10,000 MAD</span>
              <span>150,000 MAD</span>
              <span>300,000 MAD</span>
            </div>
          </div>
        </div>

        {/* Live Simulation Projection Waterfall */}
        <div className="bg-[#0b0f19] p-4 rounded-xl border border-gray-800 grid grid-cols-2 md:grid-cols-5 gap-4 text-xs font-mono">
          <div>
            <span className="text-gray-500 block">Gross Revenue</span>
            <span className="text-white font-bold text-sm">{grossRevenue.toLocaleString()} MAD</span>
            <span className="text-[10px] text-gray-500 block">{deliveredOrders} orders</span>
          </div>

          <div>
            <span className="text-gray-500 block">Total Ad Spend</span>
            <span className="text-amber-400 font-bold text-sm">-{totalAdSpend.toLocaleString()} MAD</span>
            <span className="text-[10px] text-gray-500 block">CAC: {blendedCac.toFixed(1)} MAD</span>
          </div>

          <div>
            <span className="text-gray-500 block">Cost of Goods (COGS)</span>
            <span className="text-red-400 font-bold text-sm">-{Math.round(totalCogs).toLocaleString()} MAD</span>
            <span className="text-[10px] text-gray-500 block">32% of retail</span>
          </div>

          <div>
            <span className="text-gray-500 block">Delivery + Returns</span>
            <span className="text-red-400 font-bold text-sm">-{Math.round(shippingDeliveryCost + returnCost).toLocaleString()} MAD</span>
            <span className="text-[10px] text-gray-500 block">18% return penalty</span>
          </div>

          <div>
            <span className="text-gray-500 block">Net Bottom Line</span>
            <span className={`font-bold text-base ${projectedNetProfit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {projectedNetProfit.toLocaleString()} MAD
            </span>
            <span className="text-[10px] text-emerald-500 block">Margin: {grossRevenue > 0 ? ((projectedNetProfit / grossRevenue) * 100).toFixed(1) : 0}%</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: RAMADAN SEASONAL DEMAND & SUPPLY FORECAST */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              Seasonal Predictive Intelligence: Ramadan &amp; Eid Surge
            </h3>
            <p className="text-xs text-gray-400">
              Predictive demand model for Sahrawi Mlahfa fabrics and Muqam Selham royal garments.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono">
            Model: Prophet-ARIMA v2.4
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#0b0f19] p-4 rounded-xl border border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-gray-300 font-semibold">
              <span>Ghaz Ghlid (Classic Thick)</span>
              <span className="text-emerald-400 font-mono">+380% Demand</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              Expected surge during holy month. Projected requirement: <strong>14,500 rolls</strong> across Morocco wholesale networks.
            </p>
            <div className="text-[11px] text-amber-400 font-mono pt-1">
              Safety Stock: 3 containers reserved at Sapino Nouaceur
            </div>
          </div>

          <div className="bg-[#0b0f19] p-4 rounded-xl border border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-gray-300 font-semibold">
              <span>Turkish 3D &amp; Al-Mehjer</span>
              <span className="text-emerald-400 font-mono">+290% Demand</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              High-margin gift purchases for Eid. Projected requirement: <strong>8,200 rolls</strong> (Casablanca Maarif and Marrakech Gueliz).
            </p>
            <div className="text-[11px] text-emerald-400 font-mono pt-1">
              Stock Status: On track (ETA Feb 18 via Maersk)
            </div>
          </div>

          <div className="bg-[#0b0f19] p-4 rounded-xl border border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-gray-300 font-semibold">
              <span>Muqam Gulf Selham (550 MAD)</span>
              <span className="text-emerald-400 font-mono">+420% Demand</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              Peak Tarawih prayer apparel demand. Projected sales: <strong>2,400 units</strong>.
            </p>
            <div className="text-[11px] text-purple-400 font-mono pt-1">
              Tailor Floor: Capacity locked at 120 pcs/day
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
