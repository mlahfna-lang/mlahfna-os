"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Ship, Thermometer, Droplets, ShieldAlert, CheckCircle2 } from "lucide-react";

export interface ContainerNodeData {
  containerNumber: string;
  vesselName: string;
  billOfLading: string;
  customsDum: string;
  tempC: number;
  humidityPct: number;
  status: "IN_TRANSIT" | "CLEARED" | "CUSTOMS_HOLD";
  isRecalled?: boolean;
}

export const ContainerNode = memo((props: NodeProps) => {
  const data = props.data as unknown as ContainerNodeData;
  const isRecalled = data?.isRecalled;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-2xl p-4 transition-all duration-300 backdrop-blur-xl ${
        isRecalled
          ? "bg-[#FF0055]/20 border-2 border-[#FF0055] shadow-[0_0_25px_#FF005570]"
          : "bg-[#052659]/90 border border-[#5483B3]/60 shadow-[0_0_20px_rgba(84,131,179,0.25)] hover:border-[#7DA0CA]"
      }`}
    >
      {/* Target Handle from Supplier */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-[#5483B3] !border-2 !border-[#021024]"
      />

      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono font-black text-[#7DA0CA] uppercase tracking-wider flex items-center gap-1">
          <Ship className="h-3 w-3 text-[#5483B3]" />
          <span>MARITIME TRANSIT</span>
        </span>
        <span
          className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
            data.status === "CLEARED"
              ? "text-emerald-400 bg-emerald-400/15 border-emerald-400/30"
              : "text-amber-400 bg-amber-400/15 border-amber-400/30"
          }`}
        >
          {data.status === "CLEARED" ? "PORTNET CLEARED" : "IN TRANSIT"}
        </span>
      </div>

      <div className="flex items-center gap-2.5 mb-2">
        <div className="h-9 w-9 rounded-xl bg-[#5483B3]/20 border border-[#5483B3]/40 flex items-center justify-center text-[#C1E8FF]">
          <Ship className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-white font-mono">{data.containerNumber}</h4>
          <p className="text-[10px] text-[#7DA0CA] font-mono">{data.vesselName}</p>
        </div>
      </div>

      {/* IoT Live Sensor Readouts */}
      <div className="grid grid-cols-2 gap-2 my-2.5 p-2 rounded-xl bg-[#021024]/80 border border-[#5483B3]/25 font-mono text-[10px]">
        <div className="flex items-center gap-1.5">
          <Thermometer className="h-3 w-3 text-[#00F0FF]" />
          <div>
            <span className="text-[#7DA0CA] text-[9px] block">TEMP:</span>
            <span className="text-[#C1E8FF] font-bold">{data.tempC}°C</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="h-3 w-3 text-[#7DA0CA]" />
          <div>
            <span className="text-[#7DA0CA] text-[9px] block">HUMIDITY:</span>
            <span className="text-[#C1E8FF] font-bold">{data.humidityPct}%</span>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#5483B3]/25 space-y-1 font-mono text-[10px]">
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">PortNet DUM:</span>
          <span className="text-emerald-400 font-bold">{data.customsDum}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Bill of Lading:</span>
          <span className="text-[#C1E8FF]">{data.billOfLading}</span>
        </div>
      </div>

      {isRecalled && (
        <div className="mt-2 text-[10px] font-mono font-black text-[#FF0055] bg-[#FF0055]/20 p-1.5 rounded-lg text-center animate-pulse">
          ⚠️ QUARANTINE MANIFEST PENDING
        </div>
      )}

      {/* Source Handle to Factory */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-[#5483B3] !border-2 !border-[#021024]"
      />
    </div>
  );
});

ContainerNode.displayName = "ContainerNode";
