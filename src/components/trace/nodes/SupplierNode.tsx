"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Factory, ShieldCheck, MapPin, Globe } from "lucide-react";

export interface SupplierNodeData {
  title: string;
  supplierName: string;
  originCountry: string;
  city: string;
  materialSku: string;
  lotNumber: string;
  certified: boolean;
  isRecalled?: boolean;
}

export const SupplierNode = memo((props: NodeProps) => {
  const data = props.data as unknown as SupplierNodeData;
  const isRecalled = data?.isRecalled;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-2xl p-4 transition-all duration-300 backdrop-blur-xl ${
        isRecalled
          ? "bg-[#FF0055]/20 border-2 border-[#FF0055] shadow-[0_0_25px_#FF005570]"
          : "bg-[#052659]/90 border border-[#00F0FF]/50 shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:border-[#00F0FF]"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono font-black text-[#00F0FF] uppercase tracking-wider flex items-center gap-1">
          <Globe className="h-3 w-3" />
          <span>ORIGIN TIER 1</span>
        </span>
        {data.certified && (
          <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-400/15 px-2 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
            <ShieldCheck className="h-2.5 w-2.5" />
            <span>CERTIFIED</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5 mb-2">
        <div className="h-9 w-9 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/40 flex items-center justify-center text-[#00F0FF]">
          <Factory className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-white">{data.supplierName}</h4>
          <p className="text-[10px] text-[#7DA0CA] font-mono flex items-center gap-1">
            <MapPin className="h-2.5 w-2.5" />
            <span>
              {data.city}, {data.originCountry}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#5483B3]/25 space-y-1 font-mono text-[10px]">
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Material SKU:</span>
          <span className="text-[#C1E8FF] font-bold">{data.materialSku}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Raw Lot ID:</span>
          <span className="text-[#00F0FF] font-black">{data.lotNumber}</span>
        </div>
      </div>

      {isRecalled && (
        <div className="mt-2 text-[10px] font-mono font-black text-[#FF0055] bg-[#FF0055]/20 p-1.5 rounded-lg text-center animate-pulse">
          ⚠️ SOURCE DEFECT IDENTIFIED
        </div>
      )}

      {/* React Flow Source Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-[#00F0FF] !border-2 !border-[#021024]"
      />
    </div>
  );
});

SupplierNode.displayName = "SupplierNode";
