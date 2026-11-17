"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  RotateCcw,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";
import { resolveQuarantineAction } from "@/actions/orders";

interface QuarantineItem {
  id: string;
  orderId: string;
  orderNumber: string;
  sku: string;
  qty: number;
  condition: string;
  notes?: string | null;
  customerName?: string;
  city?: string;
}

interface QuarantineAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingAudits?: QuarantineItem[];
  onAuditResolved?: () => void;
}

export function QuarantineAuditModal({
  isOpen,
  onClose,
  pendingAudits = [],
  onAuditResolved,
}: QuarantineAuditModalProps) {
  const [items, setItems] = useState<QuarantineItem[]>(pendingAudits);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  const handleResolve = async (
    auditId: string,
    condition: "INTACT" | "DAMAGED" | "CARRIER_LOST"
  ) => {
    setIsProcessingId(auditId);
    try {
      const res = await resolveQuarantineAction({
        auditId,
        condition,
        notes:
          condition === "INTACT"
            ? "Vérifié intact par contrôleur qualité WMS"
            : condition === "DAMAGED"
            ? "Article endommagé pendant le transport - Mis au rebut"
            : "Colis spolié / Perdu par le transporteur - Litige ouvert",
      });

      if (res.success) {
        setItems((prev) => prev.filter((it) => it.id !== auditId));
        onAuditResolved?.();
      }
    } catch (err) {
      console.error("Resolution error:", err);
    } finally {
      setIsProcessingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl rounded-3xl border border-[#384358] bg-[#0E1322] p-6 shadow-2xl my-8 relative overflow-hidden"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#384358]/60">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Quarantaine & Audit des Retours</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                  {items.length} En attente
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Inspection physique des colis retournés avant réintégration stock ou litige
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 max-h-96 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#161B2A]/50 border border-[#384358] text-slate-400 text-xs">
              <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2 opacity-80" />
              <span>Aucun article en attente d&apos;audit de quarantaine. Tous les retours sont traités.</span>
            </div>
          ) : (
            items.map((it) => (
              <div
                key={it.id}
                className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-white">{it.orderNumber}</span>
                    <span className="text-slate-400 font-mono text-[11px] ml-2">
                      SKU: <strong className="text-[#EF4444]">{it.sku}</strong> • Qté: {it.qty}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                    PENDING INSPECTION
                  </span>
                </div>

                <div className="text-[11px] text-slate-400">
                  {it.notes || "Colis retourné au quai de déchargement"}
                </div>

                {/* Audit Action Buttons */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    disabled={isProcessingId === it.id}
                    onClick={() => handleResolve(it.id, "INTACT")}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Intact (Remise en Stock)</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingId === it.id}
                    onClick={() => handleResolve(it.id, "DAMAGED")}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#EF4444]/20 border border-[#EF4444]/40 text-[#EF4444] hover:bg-[#EF4444]/30 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>Endommagé (Rebut)</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingId === it.id}
                    onClick={() => handleResolve(it.id, "CARRIER_LOST")}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 hover:bg-rose-600/30 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                    <span>Perte Transporteur</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
