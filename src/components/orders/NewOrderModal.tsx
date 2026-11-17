"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  Loader2,
  MapPin,
  Package,
} from "lucide-react";
import { createOrderAction, type CreateOrderInput } from "@/actions/orders";

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated?: () => void;
}

export function NewOrderModal({ isOpen, onClose, onOrderCreated }: NewOrderModalProps) {
  const [brand, setBrand] = useState<CreateOrderInput["brand"]>("MLAHFNA");
  const [stockLocationId, setStockLocationId] = useState("");
  const [carrier, setCarrier] = useState<CreateOrderInput["carrier"]>("MLAHFNA_FLEET");
  const [shippingFeeMAD, setShippingFeeMAD] = useState(30);

  // Customer state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [address, setAddress] = useState("");
  const [iceNumber, setIceNumber] = useState("");

  // Items state
  const [items, setItems] = useState<
    Array<{
      sku: string;
      productName: string;
      qty: number;
      unitPriceMAD: number;
      unitCogsMAD: number;
    }>
  >([
    {
      sku: "MLH-GHZ-01",
      productName: "Mlahfa Ghaz Ghlid Indigo",
      qty: 1,
      unitPriceMAD: 450,
      unitCogsMAD: 180,
    },
  ]);

  // Manager Override
  const [managerOverride, setManagerOverride] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stock Locations (default fallbacks)
  const locations = [
    { id: "cm81111111111111111111111", code: "WH-LAY-01", name: "Entrepôt Central Laâyoune" },
    { id: "cm82222222222222222222222", code: "WH-CAS-01", name: "Hub Logistique Casablanca Maârif" },
    { id: "cm83333333333333333333333", code: "STORE-RAK", name: "Boutique Guéliz Marrakech" },
  ];

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        sku: `SKU-${Date.now().toString().slice(-4)}`,
        productName: "Nouvel Article",
        qty: 1,
        unitPriceMAD: 350,
        unitCogsMAD: 120,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: string | number) => {
    setItems((prev) =>
      prev.map((it, i) => (i === index ? { ...it, [field]: value } : it))
    );
  };

  const subtotalMAD = items.reduce((sum, it) => sum + it.qty * it.unitPriceMAD, 0);
  const totalCogsMAD = items.reduce((sum, it) => sum + it.qty * it.unitCogsMAD, 0);
  const packagingBOM = 15;
  const carrierCost = carrier === "MLAHFNA_FLEET" ? 20 : 35;
  const totalCodMAD = subtotalMAD + shippingFeeMAD;
  const estNetProfit = totalCodMAD - totalCogsMAD - shippingFeeMAD - packagingBOM - carrierCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName || !phone || !city || !address) {
      setErrorMsg("Veuillez renseigner tous les champs obligatoires du destinataire.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Veuillez ajouter au moins un article.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Find actual stockLocationId if blank
      const targetLocId = stockLocationId || locations[0]?.id || "default";

      const res = await createOrderAction({
        brand,
        stockLocationId: targetLocId,
        carrier,
        shippingFeeMAD,
        managerOverride,
        customer: {
          fullName,
          phone,
          city,
          address,
          iceNumber: iceNumber || undefined,
          customerType: iceNumber ? "WHOLESALE_MERCHANT" : "RETAIL",
        },
        items,
      });

      if (!res.success) {
        setErrorMsg(res.error || "Erreur création commande");
        setIsSubmitting(false);
        return;
      }

      onOrderCreated?.();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur inattendue");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#0F1117]/95 p-6 shadow-2xl my-8 relative overflow-hidden text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-[#FF3B1D]/15 border border-[#FF3B1D]/30 flex items-center justify-center text-[#FF3B1D]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Nouvelle Commande COD</h2>
              <p className="text-xs text-slate-400">
                Réservation de stock automatique et émission d&apos;étiquette QR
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

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          {/* Brand & Stock Location */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Marque Holding</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as CreateOrderInput["brand"])}
                className="w-full px-3 py-2 rounded-xl bg-[#161B2A] border border-[#384358] text-white focus:border-[#FFA586] focus:outline-none"
              >
                <option value="MLAHFNA">MLAHFNA (Mlahfas & Sahrawi)</option>
                <option value="MUQAM">MUQAM (Haute Couture Homme)</option>
                <option value="LE_REEM">LE REEM (Maroquinerie & Chaussures)</option>
                <option value="SABR">SABR (Parfumerie & Huiles)</option>
                <option value="ARZI">ARZI (Menuiserie & Bois)</option>
                <option value="DOU">DÔU (Textile)</option>
                <option value="CERVID">CERVID (Accessoires)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Entrepôt WMS</label>
              <select
                value={stockLocationId}
                onChange={(e) => setStockLocationId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#161B2A] border border-[#384358] text-white focus:border-[#FFA586] focus:outline-none font-mono"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.code} - {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Customer Information */}
          <div className="p-3.5 rounded-2xl bg-[#161B2A]/70 border border-[#384358]/60 space-y-3">
            <div className="font-bold text-white text-xs flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#FFA586]" />
              <span>Coordonnées Destinataire</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Nom et Prénom du client..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0F19] border border-[#384358] text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  required
                  placeholder="Téléphone (ex. 0654565479)..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0F19] border border-[#384358] text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none font-mono"
                />
              </div>

              <div>
                <input
                  type="text"
                  required
                  placeholder="Ville (ex. Zagora, Casablanca)..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0F19] border border-[#384358] text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  placeholder="ICE (optionnel pour B2B)..."
                  value={iceNumber}
                  onChange={(e) => setIceNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0F19] border border-[#384358] text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  placeholder="Adresse complète (Quartier, Rue, N° d'immeuble)..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0F19] border border-[#384358] text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Items Section */}
          <div className="p-3.5 rounded-2xl bg-[#161B2A]/70 border border-[#384358]/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-[#FFA586]" />
                <span>Articles de la Commande</span>
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-[#FFA586] hover:bg-slate-700 font-semibold text-[11px]"
              >
                <Plus className="h-3 w-3" />
                <span>Ajouter article</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-[#0B0F19] border border-slate-800"
                >
                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="SKU"
                      value={it.sku}
                      onChange={(e) => handleItemChange(idx, "sku", e.target.value)}
                      className="w-full px-2 py-1 rounded-lg bg-black border border-slate-700 text-white font-mono text-[11px]"
                    />
                  </div>
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Désignation"
                      value={it.productName}
                      onChange={(e) => handleItemChange(idx, "productName", e.target.value)}
                      className="w-full px-2 py-1 rounded-lg bg-black border border-slate-700 text-white text-[11px]"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={it.qty}
                      onChange={(e) =>
                        handleItemChange(idx, "qty", parseInt(e.target.value) || 1)
                      }
                      className="w-full px-2 py-1 rounded-lg bg-black border border-slate-700 text-white font-mono text-center text-[11px]"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={it.unitPriceMAD}
                      onChange={(e) =>
                        handleItemChange(idx, "unitPriceMAD", parseFloat(e.target.value) || 0)
                      }
                      className="w-full px-2 py-1 rounded-lg bg-black border border-slate-700 text-[#FFA586] font-mono text-right text-[11px]"
                    />
                  </div>
                  <div className="col-span-1 text-center">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carrier & Financial Preview */}
          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Transporteur COD</label>
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value as CreateOrderInput["carrier"])}
                className="w-full px-3 py-2 rounded-xl bg-[#161B2A] border border-[#384358] text-white focus:border-[#FFA586] focus:outline-none font-mono"
              >
                <option value="MLAHFNA_FLEET">Mlahfna Fleet (Interne)</option>
                <option value="AMANA">Amana Express</option>
                <option value="OZON_EXPRESS">Ozon Express</option>
                <option value="SPEEDAF">Speedaf Express</option>
                <option value="ONCF_EXPRESS">ONCF Supratours</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Frais de Livraison (MAD)</label>
              <input
                type="number"
                min={0}
                value={shippingFeeMAD}
                onChange={(e) => setShippingFeeMAD(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-[#161B2A] border border-[#384358] text-white font-mono focus:border-[#FFA586] focus:outline-none"
              />
            </div>
          </div>

          {/* Financial Summary Pill Box */}
          <div className="p-4 rounded-2xl bg-[#0B0B0E] border border-white/[0.08] flex items-center justify-between font-mono">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">Montant COD Total</span>
              <span className="text-xl font-black text-[#FF3B1D]">
                {totalCodMAD.toLocaleString("fr-FR")} MAD
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Marge Nette Estimée</span>
              <span className="text-sm font-bold text-[#10B981]">
                +{estNetProfit.toLocaleString("fr-FR")} MAD (
                {totalCodMAD > 0 ? Math.round((estNetProfit / totalCodMAD) * 100) : 0}%)
              </span>
            </div>
          </div>

          {/* Manager Override Checkbox */}
          <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
            <input
              type="checkbox"
              id="manager-override"
              checked={managerOverride}
              onChange={(e) => setManagerOverride(e.target.checked)}
              className="rounded border-white/20 bg-black/40 text-[#FF3B1D] focus:ring-[#FF3B1D]"
            />
            <label htmlFor="manager-override" className="cursor-pointer">
              Dérogation Manager (Autoriser même si client Blacklisté ou avec LCN en cours)
            </label>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/[0.1] text-slate-300 hover:text-white hover:bg-white/[0.04]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-[#FF3B1D] hover:bg-[#E02E12] text-white font-bold text-xs shadow-lg shadow-[#FF3B1D]/30 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>Confirmer &amp; Émettre QR</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
