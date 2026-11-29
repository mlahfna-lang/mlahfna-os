"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Scissors, CheckCircle2, UserCheck, AlertOctagon } from "lucide-react";

export interface FactoryNodeData {
  factoryName: string;
  stageName: string;
  ordreDeFabId: string;
  tailorName: string;
  quantityProcessed: number;
  qualityPassed: boolean;
  dimensionsSpec: string;
  isRecalled?: boolean;
}

export const FactoryNode = memo((props: NodeProps) => {
  const data = props.data as unknown as FactoryNodeData;
  const isRecalled = data?.isRecalled;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-2xl p-4 transition-all duration-300 backdrop-blur-xl ${
        isRecalled
          ? "bg-[#FF0055]/20 border-2 border-[#FF0055] shadow-[0_0_25px_#FF005570]"
          : "bg-[#052659]/90 border border-[#10B981]/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:border-[#10B981]"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-[#10B981] !border-2 !border-[#021024]"
      />

      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono font-black text-[#10B981] uppercase tracking-wider flex items-center gap-1">
          <Scissors className="h-3 w-3" />
          <span>USINE CASABLANCA</span>
        </span>
        {data.qualityPassed && (
          <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-400/15 px-2 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
            <CheckCircle2 className="h-2.5 w-2.5" />
            <span>QC PASSED</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5 mb-2">
        <div className="h-9 w-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
          <Scissors className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-white">{data.factoryName}</h4>
          <p className="text-[10px] text-[#7DA0CA] font-mono">Stage: {data.stageName}</p>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#5483B3]/25 space-y-1 font-mono text-[10px]">
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Ordre de Fab:</span>
          <span className="text-[#C1E8FF] font-bold">{data.ordreDeFabId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Master Artisan:</span>
          <span className="text-[#C1E8FF]">{data.tailorName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Batch Spec:</span>
          <span className="text-emerald-400 font-bold">{data.dimensionsSpec}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#7DA0CA]">Output Units:</span>
          <span className="text-white font-black">{data.quantityProcessed} PCS</span>
        </div>
      </div>

      {isRecalled && (
        <div className="mt-2 text-[10px] font-mono font-black text-[#FF0055] bg-[#FF0055]/20 p-1.5 rounded-lg text-center animate-pulse flex items-center justify-center gap-1">
          <AlertOctagon className="h-3 w-3" />
          <span>PRODUCTION LOT RECALLED</span>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-[#10B981] !border-2 !border-[#021024]"
      />
    </div>
  );
});

FactoryNode.displayName = "FactoryNode";
