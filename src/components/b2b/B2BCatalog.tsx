"use client";

import React, { useState, useMemo, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  Send,
  CreditCard,
  Sparkles,
  ShieldCheck,
  Percent,
} from "lucide-react";
import { submitB2bBulkOrderAction, type CustomerCreditStatus } from "@/lib/actions/b2b-actions";

export interface B2bProduct {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  category: string;
  wholesalePriceMad: number;
  retailPriceMad: number;
  dimensions: string;
  minWholesaleQty: number;
  stockAvailableRolls: number;
  fabricSpecs: string;
  badge?: string;
}

export const WHOLESALE_CATALOG: B2bProduct[] = [
  {
    id: "p-ghz-50",
    sku: "MLH-GHZ-50",
    name: "Mlahfa Ghaz Ghlid (Coton Supima Tadla)",
    nameAr: "ملحفة غاز غليظ (قطن تادلة الرفيع)",
    category: "Mlahfas Traditionnelles",
    wholesalePriceMad: 50,
    retailPriceMad: 70,
    dimensions: "4.50m × 1.50m",
    minWholesaleQty: 10,
    stockAvailableRolls: 1450,
    fabricSpecs: "100% Coton Supima Tadla, tissage serré 180g/m², infroissable",
    badge: "Bestseller Saharien",
  },
  {
    id: "p-trk-60",
    sku: "MLH-TRK-60",
    name: "Mlahfa Turkish 3D Jacquard",
    nameAr: "ملحفة تركية 3D جاكار مذهب",
    category: "Mlahfas Traditionnelles",
    wholesalePriceMad: 60,
    retailPriceMad: 80,
    dimensions: "4.50m × 1.50m",
    minWholesaleQty: 10,
    stockAvailableRolls: 820,
    fabricSpecs: "Fibre micro-modal soyeuse, motifs en relief 3D thermo-fixés",
    badge: "Haute Définition",
  },
  {
    id: "p-mhj-70",
    sku: "MLH-MHJ-70",
    name: "Mlahfa Al-Mehjer (Crêpe Satin d'Or)",
    nameAr: "ملحفة المهجر (كريب ساتان ملكي)",
    category: "Haute Couture Saharienne",
    wholesalePriceMad: 70,
    retailPriceMad: 90,
    dimensions: "4.50m × 1.50m",
    minWholesaleQty: 10,
    stockAvailableRolls: 640,
    fabricSpecs: "Crêpe de soie lourd, tombé noble pour cérémonies et fêtes",
    badge: "Luxe Prestige",
  },
  {
    id: "p-stn-85",
    sku: "MLH-STN-85",
    name: "Satin Royal Saharien Impérial",
    nameAr: "ساتان ملكي صحراوي أصيل",
    category: "Haute Couture Saharienne",
    wholesalePriceMad: 85,
    retailPriceMad: 120,
    dimensions: "4.50m × 1.50m",
    minWholesaleQty: 10,
    stockAvailableRolls: 410,
    fabricSpecs: "Satin de soie nacré réfléchissant, coloris indigo profond & or",
  },
  {
    id: "p-slh-380",
    sku: "MQM-SLH-550",
    name: "Selham Muqam du Golfe (Sans Capuche)",
    nameAr: "سلهام مقام الخليجي بدون قب",
    category: "Prêt-à-Porter Muqam",
    wholesalePriceMad: 380,
    retailPriceMad: 550,
    dimensions: "Tailles S / M / L / XL",
    minWholesaleQty: 5,
    stockAvailableRolls: 290,
    fabricSpecs: "Drap de laine fine 100% mérinos d'Australie, broderie fil d'argent",
    badge: "Marges Élevées",
  },
  {
    id: "p-jcq-140",
    sku: "MQM-JCQ-5PK",
    name: "Pack 5 Pulls Jacquard Hiver Muqam",
    nameAr: "حزمة 5 سترات جاكار شتوية مقام",
    category: "Prêt-à-Porter Muqam",
    wholesalePriceMad: 140,
    retailPriceMad: 199,
    dimensions: "Assortiment 5 coloris",
    minWholesaleQty: 10,
    stockAvailableRolls: 980,
    fabricSpecs: "Maille tricotée douce 320g, anti-boulochage certifié ISO 9001",
  },
  {
    id: "p-gdr-65",
    sku: "MLH-GDR-65",
    name: "Voile Guédra Indigo Traditionnel",
    nameAr: "شيلة الكيدرة نيلة صحراوية حرة",
    category: "Artisanat Saharien",
    wholesalePriceMad: 65,
    retailPriceMad: 95,
    dimensions: "4.50m × 1.50m",
    minWholesaleQty: 10,
    stockAvailableRolls: 530,
    fabricSpecs: "Teinture naturelle à la Nila bleue de Guelmim, fixation garantie",
  },
];

export interface B2BCatalogProps {
  creditStatus: CustomerCreditStatus;
  customerId: string;
  onOrderSuccess?: (orderNumber: string, planCode?: string) => void;
}

export function B2BCatalog({ creditStatus, customerId, onOrderSuccess }: B2BCatalogProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [paymentTerm, setPaymentTerm] = useState<
    "CASH_ON_DELIVERY" | "BNPL_INSTALLMENTS_3M" | "BNPL_INSTALLMENTS_6M" | "CREDIT_30D"
  >("BNPL_INSTALLMENTS_3M");
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccessData, setOrderSuccessData] = useState<{
    orderNumber: string;
    totalAmountMad: number;
    itemsCount: number;
    installmentPlanCode?: string;
  } | null>(null);

  const handleQtyChange = (sku: string, valStr: string) => {
    const val = parseInt(valStr, 10);
    setQuantities((prev) => ({
      ...prev,
      [sku]: isNaN(val) || val < 0 ? 0 : val,
    }));
  };

  const setFastQty = (sku: string, qty: number) => {
    setQuantities((prev) => ({
      ...prev,
      [sku]: qty,
    }));
  };

  // Order summary calculations
  const { totalUnits, totalAmountMad, itemsToSubmit } = useMemo(() => {
    const items: Array<{
      sku: string;
      name: string;
      wholesalePrice: number;
      quantity: number;
    }> = [];
    let units = 0;
    let total = 0;

    for (const prod of WHOLESALE_CATALOG) {
      const q = quantities[prod.sku] || 0;
      if (q > 0) {
        units += q;
        total += q * prod.wholesalePriceMad;
        items.push({
          sku: prod.sku,
          name: prod.name,
          wholesalePrice: prod.wholesalePriceMad,
          quantity: q,
        });
      }
    }

    return { totalUnits: units, totalAmountMad: total, itemsToSubmit: items };
  }, [quantities]);

  // Credit feasibility calculation
  const isCreditExceeded =
    paymentTerm !== "CASH_ON_DELIVERY" &&
    totalAmountMad > creditStatus.availableCredit;

  const handleSubmitBulkOrder = () => {
    if (itemsToSubmit.length === 0) {
      setOrderError("Veuillez saisir au moins une quantité supérieure à 0.");
      return;
    }

    if (isCreditExceeded) {
      setOrderError(
        `Dépassement de plafond de crédit autorisé. Crédit disponible : ${creditStatus.availableCredit.toLocaleString(
          "fr-FR"
        )} MAD, montant commande : ${totalAmountMad.toLocaleString("fr-FR")} MAD.`
      );
      return;
    }

    setOrderError(null);

    startTransition(async () => {
      const result = await submitB2bBulkOrderAction({
        customerId,
        items: itemsToSubmit,
        paymentTerm,
        notes: notes || undefined,
      });

      if (!result.success) {
        setOrderError(result.error);
        return;
      }

      setOrderSuccessData({
        orderNumber: result.data.orderNumber,
        totalAmountMad: result.data.totalAmountMad,
        itemsCount: result.data.itemsCount,
        installmentPlanCode: result.data.installmentPlanCode,
      });

      setQuantities({});
      setNotes("");

      if (onOrderSuccess) {
        onOrderSuccess(result.data.orderNumber, result.data.installmentPlanCode);
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: PRODUCT CATALOG & FAST QUANTITY INPUT TABLE */}
      <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-700/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                Tarifs de Gros Officiels • Prix HT Fabricant
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Min. 10 Pièces / Réf.
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-2 flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#EF4444]" />
              Catalogue Tissus & Prêt-à-Porter Saharien
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Saisissez directement les volumes souhaités dans la grille pour constituer votre bon de commande gros.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const prefill: Record<string, number> = {};
                WHOLESALE_CATALOG.forEach((p) => {
                  prefill[p.sku] = p.minWholesaleQty * 2;
                });
                setQuantities(prefill);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs font-medium text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#EF4444]" />
              Remplir Lot Standard (20 pcs/art)
            </button>
            <button
              onClick={() => setQuantities({})}
              className="px-3 py-2 rounded-xl bg-slate-800/40 hover:bg-slate-700/40 border border-slate-700/50 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Réinitialiser
            </button>
          </div>
        </div>

        {/* BULK MATRIX TABLE */}
        <div className="overflow-x-auto mt-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 text-xs text-slate-400 font-mono uppercase tracking-wider">
                <th className="py-3 px-4">Article & Spécifications</th>
                <th className="py-3 px-3">Dimensions</th>
                <th className="py-3 px-3 text-right">Prix Gros (HT)</th>
                <th className="py-3 px-3 text-right">Prix Public Recommandé</th>
                <th className="py-3 px-3 text-center">Marge Revendeur</th>
                <th className="py-3 px-4 text-center">Quantité (Pièces)</th>
                <th className="py-3 px-4 text-right">Sous-Total (MAD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {WHOLESALE_CATALOG.map((prod) => {
                const qty = quantities[prod.sku] || 0;
                const subtotal = qty * prod.wholesalePriceMad;
                const marginMad = prod.retailPriceMad - prod.wholesalePriceMad;
                const marginPct = Math.round((marginMad / prod.wholesalePriceMad) * 100);

                return (
                  <tr
                    key={prod.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      qty > 0 ? "bg-slate-800/20" : ""
                    }`}
                  >
                    <td className="py-4 px-4 font-sans">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#242F49] border border-[#384358] flex items-center justify-center text-[#EF4444] shrink-0 font-mono text-xs font-bold">
                          {prod.sku.split("-")[1]}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-sm">
                              {prod.name}
                            </span>
                            {prod.badge && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-arabic mt-0.5" dir="rtl">
                            {prod.nameAr}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                            {prod.fabricSpecs}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3 text-xs text-slate-300 font-mono">
                      {prod.dimensions}
                    </td>

                    <td className="py-4 px-3 text-right font-bold text-[#EF4444] tabular-nums text-sm">
                      {prod.wholesalePriceMad.toLocaleString("fr-FR")} MAD
                    </td>

                    <td className="py-4 px-3 text-right text-xs text-slate-400 tabular-nums">
                      {prod.retailPriceMad.toLocaleString("fr-FR")} MAD
                    </td>

                    <td className="py-4 px-3 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <Percent className="h-3 w-3" />
                        +{marginPct}% ({marginMad} MAD)
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleQtyChange(prod.sku, String(Math.max(0, qty - prod.minWholesaleQty)))
                          }
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold border border-slate-700"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          step={prod.minWholesaleQty}
                          value={qty === 0 ? "" : qty}
                          placeholder="0"
                          onChange={(e) => handleQtyChange(prod.sku, e.target.value)}
                          className="w-20 px-2 py-1.5 text-center bg-slate-900 border border-slate-700 rounded-lg text-white font-mono font-bold text-sm focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleQtyChange(
                              prod.sku,
                              String(qty === 0 ? prod.minWholesaleQty : qty + prod.minWholesaleQty)
                            )
                          }
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold border border-slate-700"
                        >
                          +
                        </button>
                      </div>

                      {/* Quick preset buttons */}
                      <div className="flex justify-center gap-1 mt-1 text-[10px] text-slate-500">
                        <button
                          onClick={() => setFastQty(prod.sku, 20)}
                          className="hover:text-[#EF4444] underline"
                        >
                          20
                        </button>
                        <span>•</span>
                        <button
                          onClick={() => setFastQty(prod.sku, 50)}
                          className="hover:text-[#EF4444] underline"
                        >
                          50
                        </button>
                        <span>•</span>
                        <button
                          onClick={() => setFastQty(prod.sku, 100)}
                          className="hover:text-[#EF4444] underline"
                        >
                          100
                        </button>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right font-bold text-white tabular-nums">
                      {subtotal > 0 ? (
                        <span className="text-[#EF4444]">
                          {subtotal.toLocaleString("fr-FR")} MAD
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: BULK ORDER SUMMARY & PAYMENT TERMS (BNPL vs COD) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Term Selector (BNPL Mourabaha 0% vs COD) */}
        <div className="lg:col-span-2 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-[#EF4444]" />
            Conditions de Paiement & Modalités B2B
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* BNPL 3 Months */}
            <div
              onClick={() => setPaymentTerm("BNPL_INSTALLMENTS_3M")}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentTerm === "BNPL_INSTALLMENTS_3M"
                  ? "bg-[#EF4444]/10 border-[#EF4444] ring-1 ring-[#EF4444]"
                  : "bg-slate-900/60 border-slate-700/80 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Recommandé • 0% Majoration
                </span>
                <input
                  type="radio"
                  name="paymentTerm"
                  checked={paymentTerm === "BNPL_INSTALLMENTS_3M"}
                  onChange={() => setPaymentTerm("BNPL_INSTALLMENTS_3M")}
                  className="accent-[#EF4444]"
                />
              </div>
              <h4 className="text-white font-bold mt-2">BNPL — Échéancier 3 Mois</h4>
              <p className="text-xs text-slate-400 mt-1">
                Paiement fractionné en 3 mensualités égales le 1er de chaque mois via virement Attijariwafa (5141) ou LCN.
              </p>
              {totalAmountMad > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Mensualité estimée :</span>
                  <span className="text-[#EF4444] font-bold">
                    {Math.round(totalAmountMad / 3).toLocaleString("fr-FR")} MAD / mois
                  </span>
                </div>
              )}
            </div>

            {/* BNPL 6 Months */}
            <div
              onClick={() => setPaymentTerm("BNPL_INSTALLMENTS_6M")}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentTerm === "BNPL_INSTALLMENTS_6M"
                  ? "bg-[#EF4444]/10 border-[#EF4444] ring-1 ring-[#EF4444]"
                  : "bg-slate-900/60 border-slate-700/80 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                  Grands Comptes
                </span>
                <input
                  type="radio"
                  name="paymentTerm"
                  checked={paymentTerm === "BNPL_INSTALLMENTS_6M"}
                  onChange={() => setPaymentTerm("BNPL_INSTALLMENTS_6M")}
                  className="accent-[#EF4444]"
                />
              </div>
              <h4 className="text-white font-bold mt-2">BNPL — Échéancier 6 Mois</h4>
              <p className="text-xs text-slate-400 mt-1">
                Répartition sur 6 mois pour financer votre stock de haute saison (Aïd Al-Adha / Mariages d&apos;été).
              </p>
              {totalAmountMad > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Mensualité estimée :</span>
                  <span className="text-[#EF4444] font-bold">
                    {Math.round(totalAmountMad / 6).toLocaleString("fr-FR")} MAD / mois
                  </span>
                </div>
              )}
            </div>

            {/* COD Immediate */}
            <div
              onClick={() => setPaymentTerm("CASH_ON_DELIVERY")}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentTerm === "CASH_ON_DELIVERY"
                  ? "bg-[#EF4444]/10 border-[#EF4444] ring-1 ring-[#EF4444]"
                  : "bg-slate-900/60 border-slate-700/80 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                  Comptant
                </span>
                <input
                  type="radio"
                  name="paymentTerm"
                  checked={paymentTerm === "CASH_ON_DELIVERY"}
                  onChange={() => setPaymentTerm("CASH_ON_DELIVERY")}
                  className="accent-[#EF4444]"
                />
              </div>
              <h4 className="text-white font-bold mt-2">Paiement au Dépôt (COD)</h4>
              <p className="text-xs text-slate-400 mt-1">
                Règlement par chèque certifié ou virement bancaire dès réception au quai de livraison.
              </p>
            </div>

            {/* 30 Days Credit */}
            <div
              onClick={() => setPaymentTerm("CREDIT_30D")}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentTerm === "CREDIT_30D"
                  ? "bg-[#EF4444]/10 border-[#EF4444] ring-1 ring-[#EF4444]"
                  : "bg-slate-900/60 border-slate-700/80 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                  Facture 30 Jours
                </span>
                <input
                  type="radio"
                  name="paymentTerm"
                  checked={paymentTerm === "CREDIT_30D"}
                  onChange={() => setPaymentTerm("CREDIT_30D")}
                  className="accent-[#EF4444]"
                />
              </div>
              <h4 className="text-white font-bold mt-2">Paiement à 30 Jours Fin de Mois</h4>
              <p className="text-xs text-slate-400 mt-1">
                Réservé aux partenaires disposant d&apos;une caution ou d&apos;un historique de plus de 6 mois.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              Instructions logistiques ou références spécifiques (Optionnel) :
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Livrer au dépôt d'Al Marsa Laâyoune avant samedi 10h..."
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#EF4444]"
            />
          </div>
        </div>

        {/* Financial Recap & Action Card */}
        <div className="bg-[#242F49]/90 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
              <span className="text-xs font-mono text-slate-400">Récapitulatif Commande</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-800 text-slate-300">
                {totalUnits} pièces
              </span>
            </div>

            <div className="space-y-3 mt-4 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span>Total Marchandises HT :</span>
                <span className="text-white font-bold">
                  {totalAmountMad.toLocaleString("fr-FR")} MAD
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>TVA Légale Marocaine (20%) :</span>
                <span>{(totalAmountMad * 0.2).toLocaleString("fr-FR")} MAD</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Frais d&apos;Acheminement Fret :</span>
                <span className="text-emerald-400 font-medium">Offert (Dès 50 pcs)</span>
              </div>

              <div className="pt-3 border-t border-slate-700/60 flex justify-between items-baseline">
                <span className="text-sm font-sans font-bold text-white">Total Net TTC :</span>
                <span className="text-xl font-bold text-[#EF4444]">
                  {(totalAmountMad * 1.2).toLocaleString("fr-FR")} MAD
                </span>
              </div>
            </div>

            {/* Credit Line Status Bar */}
            <div className="mt-6 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-2">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-400">Crédit Client Disponible :</span>
                <span
                  className={`font-bold ${
                    isCreditExceeded ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {creditStatus.availableCredit.toLocaleString("fr-FR")} MAD
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isCreditExceeded
                      ? "bg-rose-500"
                      : totalAmountMad > 0
                      ? "bg-[#EF4444]"
                      : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        ((creditStatus.currentDebt + totalAmountMad) /
                          creditStatus.creditLimit) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>

              {isCreditExceeded && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-400 font-sans pt-1">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Dépassement du plafond autorisé ({creditStatus.creditLimit} MAD).</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700/60">
            {orderError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{orderError}</span>
              </div>
            )}

            <button
              onClick={handleSubmitBulkOrder}
              disabled={isPending || totalUnits === 0 || isCreditExceeded}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-2 ${
                isPending || totalUnits === 0 || isCreditExceeded
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
                  : "bg-gradient-to-r from-[#DC2626] to-[#EF4444] hover:opacity-95 text-white"
              }`}
            >
              {isPending ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Validation & Émission du Contrat...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Valider la Commande Gros ({totalUnits} pcs)</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 mt-3 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Contrat sécurisé conforme CGNC & DGI Simpl-TVA</span>
            </div>
          </div>
        </div>
      </div>

      {/* SUCCESS MODAL */}
      <AnimatePresence>
        {orderSuccessData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#242F49] border border-[#384358] rounded-3xl p-8 max-w-lg w-full shadow-2xl text-center space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">
                  Commande Grossiste Confirmée !
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Votre bon de commande a été transmis au centre de dispatching Sapino Nouaceur.
                </p>
              </div>

              <div className="bg-slate-900/80 rounded-2xl p-4 text-xs font-mono space-y-2 border border-slate-700 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-400">Numéro Commande :</span>
                  <span className="text-white font-bold">{orderSuccessData.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Volume Total :</span>
                  <span className="text-slate-200">{orderSuccessData.itemsCount} pièces</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Montant Facturé :</span>
                  <span className="text-[#EF4444] font-bold">
                    {orderSuccessData.totalAmountMad.toLocaleString("fr-FR")} MAD HT
                  </span>
                </div>
                {orderSuccessData.installmentPlanCode && (
                  <div className="flex justify-between pt-2 border-t border-slate-800 text-emerald-400">
                    <span>Plan BNPL Rattaché :</span>
                    <span className="font-bold">{orderSuccessData.installmentPlanCode}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setOrderSuccessData(null)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EF4444] text-white font-bold text-xs shadow-lg hover:opacity-95"
                >
                  Continuer sur le Portail B2B
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
