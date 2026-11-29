"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { User, Truck, QrCode, Phone, CheckCircle2, AlertTriangle } from "lucide-react";

export interface CustomerNodeData {
  customerName: string;
  phoneMasked: string;
  destinationCity: string;
  carrierName: string;
  trackingNumber: string;
  codAmountMad: number;
  deliveryStatus: "DELIVERED" | "IN_TRANSIT" | "OUT_FOR_DELIVERY";
  isRecalled?: boolean;
}

export const CustomerNode = memo((props: NodeProps) => {
  const data = props.data as unknown as CustomerNodeData;
  const isRecalled = data?.isRecalled;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-2xl p-4 transition-all duration-300 backdrop-blur-xl ${
        isRecalled
          ? "bg-[#FF0055]/20 border-2 border-[#FF0055] shadow-[0_0_25px_#FF005570]"
          : "bg-[#052659]/90 border border-[#FFB800]/50 shadow-[0_0_20px_rgba(255,184,0,0.2)] hover:border-[#FFB800]"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-[#FFB800] !border-2 !border-[#021024]"
      />

      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono font-black text-[#FFB800] uppercase tracking-wider flex items-center gap-1">
          <Truck className="h-3 w-3" />
          <span>LAST-MILE COD</span>
        </span>
        <span
          className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
            data.deliveryStatus === "DELIVERED"
              ? "text-emerald-400 bg-emerald-400/15 border-emerald-400/30"
              : "text-amber-400 bg-amber-400/15 border-amber-400/30"
          }`}
        >
          {data.deliveryStatus}
        </span>
      </div>

      <div className="flex items-center gap-2.5 mb-2">
        <div className="h-9 w-9 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/40 flex items-center justify-center text-[#FFB800]">
          <User className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-white">{data.customerName}</h4>
          <p className="text-[10px] text-[#7DA0CA] font-mono">{data.destinationCity}, Maroc</p>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#5483B3]/25 space-y-1 font-mono text-[10px]">
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Tracking ID:</span>
          <span className="text-[#C1E8FF] font-bold">{data.trackingNumber}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Carrier:</span>
          <span className="text-amber-300 font-bold">{data.carrierName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">COD Amount:</span>
          <span className="text-emerald-400 font-black">{data.codAmountMad} MAD</span>
        </div>
      </div>

      {isRecalled && (
        <div className="mt-2 text-[10px] font-mono font-black text-[#FF0055] bg-[#FF0055]/20 p-1.5 rounded-lg text-center animate-pulse flex items-center justify-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          <span>DRAFT NOTICE QUEUED (APPROVAL REQ)</span>
        </div>
      )}
    </div>
  );
});

CustomerNode.displayName = "CustomerNode";
