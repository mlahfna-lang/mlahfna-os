"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer, X, ShieldCheck, MapPin, Phone, Truck } from "lucide-react";

interface ThermalLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: {
    orderNumber: string;
    trackingCode: string;
    qrToken: string;
    brand: string;
    carrier: string;
    codAmountMAD: number;
    createdAt: string | Date;
    customer: {
      fullName: string;
      phone: string;
      city: string;
      address: string;
    };
    items?: Array<{
      productName: string;
      qty: number;
      sku: string;
    }>;
  } | null;
}

export function ThermalLabelModal({ isOpen, onClose, order }: ThermalLabelModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    if (!order) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://mlahfna.ma";
    const trackUrl = `${origin}/track/${order.qrToken}`;

    QRCode.toDataURL(trackUrl, {
      width: 240,
      margin: 1,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })
      .then(setQrDataUrl)
      .catch((err) => console.error("QR Code generation error:", err));
  }, [order]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl border border-[#384358] bg-[#1E2538] p-6 shadow-2xl my-8">
        {/* Actions bar (hidden on print) */}
        <div className="flex items-center justify-between pb-4 border-b border-[#384358] print:hidden">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Printer className="h-4 w-4 text-[#EF4444]" />
              <span>Étiquette Thermique 100×150mm</span>
            </h3>
            <p className="text-xs text-slate-400">
              Format standard transporteur COD Maroc (Amana, Ozon, Speedaf, Fleet)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EF4444] text-white font-bold text-xs shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimer</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 100x150mm Label Sheet Container */}
        <div className="flex justify-center mt-6">
          <div
            id="thermal-label-print-area"
            className="w-[380px] bg-white text-black p-5 border-2 border-black rounded-lg shadow-2xl print:shadow-none print:border-none print:w-full print:p-0 print:m-0"
            style={{ fontFamily: "'Inter', monospace, sans-serif" }}
          >
            {/* Header: Carrier & Tracking Code */}
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase block text-slate-600">
                  TRANSPORTEUR
                </span>
                <span className="text-lg font-black tracking-tight flex items-center gap-1">
                  <Truck className="h-4 w-4 inline" />
                  {order.carrier.replace("_", " ")}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold tracking-widest uppercase block text-slate-600">
                  RÉFÉRENCE COLIS
                </span>
                <span className="text-sm font-black font-mono tracking-wider">
                  {order.trackingCode}
                </span>
              </div>
            </div>

            {/* Brand Header & Routing Destination */}
            <div className="py-2.5 border-b-2 border-black flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500">Expéditeur</span>
                <div className="font-extrabold text-xs tracking-tight">
                  MLAHFNA SARL AU • {order.brand}
                </div>
                <div className="text-[9px] text-slate-600">Hub Logistique Casablanca & Laâyoune</div>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase font-bold text-slate-500">Destination</span>
                <div className="font-black text-xl uppercase tracking-tight">
                  {order.customer.city}
                </div>
              </div>
            </div>

            {/* Middle Section: QR Code & Recipient Info */}
            <div className="grid grid-cols-12 gap-3 py-3 border-b-2 border-black items-center">
              {/* QR Code */}
              <div className="col-span-5 flex flex-col items-center justify-center border-r-2 border-black pr-2">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt="Tracking QR Code"
                    className="w-28 h-28 object-contain"
                  />
                ) : (
                  <div className="w-28 h-28 bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">
                    Chargement QR...
                  </div>
                )}
                <span className="text-[9px] font-mono text-center block mt-1 tracking-tighter">
                  SCANNER POUR SUIVI
                </span>
              </div>

              {/* Recipient Details */}
              <div className="col-span-7 pl-1 space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600 block">
                  DESTINATAIRE (CLIENT)
                </span>
                <div className="font-black text-sm leading-tight">
                  {order.customer.fullName}
                </div>
                <div className="text-xs font-mono font-bold flex items-center gap-1">
                  <Phone className="h-3 w-3 inline shrink-0" />
                  <span>{order.customer.phone}</span>
                </div>
                <div className="text-[10px] leading-tight text-slate-800 flex items-start gap-1 pt-1">
                  <MapPin className="h-3 w-3 inline shrink-0 mt-0.5" />
                  <span>{order.customer.address}</span>
                </div>
              </div>
            </div>

            {/* COD Cash Amount Box (Critical for Moroccan Delivery Courier) */}
            <div className="my-3 p-3 bg-black text-white text-center rounded">
              <span className="text-[10px] font-bold uppercase tracking-widest block text-slate-300">
                MONTANT TOTAL À ENCAISSER (COD)
              </span>
              <div className="text-3xl font-black font-mono tracking-tight my-0.5">
                {order.codAmountMAD.toLocaleString("fr-FR")} MAD
              </div>
              <span className="text-[9px] text-[#EF4444] font-semibold tracking-wider block">
                PAIEMENT EN ESPÈCES À LA LIVRAISON (CONTRE-REMBOURSEMENT)
              </span>
            </div>

            {/* Items Content Summary */}
            <div className="text-[9px] border-t border-slate-300 pt-2 text-slate-700">
              <div className="font-bold uppercase text-[8px] text-slate-500 mb-0.5">
                CONTENU DU COLIS :
              </div>
              {order.items && order.items.length > 0 ? (
                order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between font-mono">
                    <span className="truncate max-w-[240px]">
                      {it.qty}x {it.productName} ({it.sku})
                    </span>
                    <span className="font-bold">OK</span>
                  </div>
                ))
              ) : (
                <div className="font-mono">Articles textiles sahariens / Parfumerie</div>
              )}
            </div>

            {/* Footer Barcode Simulation & Security Notice */}
            <div className="mt-3 pt-2 border-t-2 border-black flex items-center justify-between text-[8px] font-mono text-slate-600">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-2.5 w-2.5 inline" />
                Mlahfna OS Security Verified
              </span>
              <span>{order.orderNumber}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
