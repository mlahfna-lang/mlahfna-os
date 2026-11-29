"use client";

import React, { useState, useTransition } from "react";
import {
  Truck,
  Send,
  RefreshCw,
  FileText,
  Webhook,
  CheckCircle2,
  Download,
  AlertCircle,
} from "lucide-react";
import {
  dispatchOzonParcelAction,
  syncOzonBulkTrackingAction,
  runFourStepBlWorkflowAction,
} from "@/actions/ozon";
import { OZON_STATUS_DICTIONARY } from "@/lib/ozon/status-mapper";
import type {
  AddParcelResult,
  TrackingStatusItem,
  DeliveryNotePdfLinks,
} from "@/lib/ozon/client";

type WorkspaceTab = "DISPATCH" | "TRACKING" | "BL_WORKFLOW" | "WEBHOOK";

const INVENTORY_PRESETS = [
  { sku: "MLH-MHJ-450", name: "Mlahfa Al-Mahjar (4.50m × 1.50m)", price: 450 },
  { sku: "MLH-TRK-3D", name: "Mlahfa Turkish 3D (4.50m × 1.50m)", price: 520 },
  { sku: "MLH-JQD-5PK", name: "Jacquard Sweater 5-Pack Bundle", price: 1750 },
];

export function OzonExpressWorkspace() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("DISPATCH");
  const [isPending, startTransition] = useTransition();

  // Tab 1: Dispatch state
  const [receiver, setReceiver] = useState("Fatima Zahra El Fassi");
  const [phone, setPhone] = useState("+212661234567");
  const [city, setCity] = useState("Laayoune");
  const [address, setAddress] = useState("Quartier Al-Qods, Rue 14");
  const [selectedSku, setSelectedSku] = useState(INVENTORY_PRESETS[0].sku);
  const [qty, setQty] = useState(1);
  const [dispatchResult, setDispatchResult] = useState<AddParcelResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tab 2: Bulk Tracking state
  const [trackingInput, setTrackingInput] = useState(
    "OZN-MLH-849201, OZN-MLH-849202, OZN-MLH-849203, OZN-MLH-849204"
  );
  const [trackingResults, setTrackingResults] = useState<TrackingStatusItem[]>([]);

  // Tab 3: 4-Step BL state
  const [blCodesInput, setBlCodesInput] = useState(
    "OZN-MLH-849201, OZN-MLH-849202, OZN-MLH-849203"
  );
  const [blResult, setBlResult] = useState<DeliveryNotePdfLinks | null>(null);

  // Tab 4: Webhook test state
  const [whOrderId, setWhOrderId] = useState("OZN-MLH-849201");
  const [whStatus, setWhStatus] = useState("DELIVERED");
  const [whResponse, setWhResponse] = useState<string | null>(null);

  const selectedProduct =
    INVENTORY_PRESETS.find((p) => p.sku === selectedSku) ?? INVENTORY_PRESETS[0];

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    startTransition(async () => {
      const res = await dispatchOzonParcelAction({
        receiver,
        phone,
        city,
        address,
        price: selectedProduct.price * qty + 50,
        items: [{ sku: selectedProduct.sku, name: selectedProduct.name, qty }],
      });
      if (res.success) {
        setDispatchResult(res.data);
      } else {
        setErrorMsg(res.error);
      }
    });
  };

  const handleBulkTracking = () => {
    setErrorMsg(null);
    const codes = trackingInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    startTransition(async () => {
      const res = await syncOzonBulkTrackingAction({ trackingNumbers: codes });
      if (res.success) {
        setTrackingResults(res.data);
      } else {
        setErrorMsg(res.error);
      }
    });
  };

  const handleGenerateBl = () => {
    setErrorMsg(null);
    const codes = blCodesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    startTransition(async () => {
      const res = await runFourStepBlWorkflowAction({ codes });
      if (res.success) {
        setBlResult(res.data);
      } else {
        setErrorMsg(res.error);
      }
    });
  };

  const handleTestWebhook = async () => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/webhooks/ozon-express", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: whOrderId,
          orderStatus: whStatus,
          situation: `Test Webhook Local (${whStatus})`,
          note: "Triggered from Mlahfna Holding OS",
        }),
      });
      const json = await res.json();
      setWhResponse(JSON.stringify(json, null, 2));
    } catch {
      setErrorMsg("Erreur lors de l'appel au webhook /api/webhooks/ozon-express");
    }
  };

  return (
    <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 p-6 shadow-xl space-y-6 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#5483B3]/20">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Ozon Express API &amp; Bon de Livraison (BL) Pipeline
            </h2>
            <p className="text-xs text-[#7DA0CA] mt-0.5">
              Expédition form-data (parcel-stock=1) • Tracking Bulk • BL 4 Étapes • Webhook Listener
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-1 text-[10px] font-mono font-bold text-[#C1E8FF]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3] animate-ping" />
          POST /api/webhooks/ozon-express
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#021024]/80 border border-[#5483B3]/25 p-1.5">
        {[
          { id: "DISPATCH" as const, label: "1. Expédition (add-parcel)", icon: Send },
          { id: "TRACKING" as const, label: "2. Tracking & Sync Bulk", icon: RefreshCw },
          { id: "BL_WORKFLOW" as const, label: "3. Workflow BL (4 Étapes)", icon: FileText },
          { id: "WEBHOOK" as const, label: "4. Webhook & Statuts", icon: Webhook },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/30"
                  : "text-[#7DA0CA] hover:text-white hover:bg-[#5483B3]/10"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 px-4 py-3 text-xs font-mono text-[#EF4444]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: DISPATCH (add-parcel) */}
      {activeTab === "DISPATCH" && (
        <form onSubmit={handleDispatch} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#7DA0CA] mb-1">Destinataire (parcel-receiver)</label>
                <input
                  type="text"
                  value={receiver}
                  onChange={(e) => setReceiver(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">Téléphone (parcel-phone)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 font-mono text-white focus:border-[#5483B3] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#7DA0CA] mb-1">Ville (parcel-city)</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                >
                  <option>Laayoune</option>
                  <option>Casablanca</option>
                  <option>Marrakesh</option>
                  <option>Tangier</option>
                  <option>Kenitra</option>
                </select>
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">Adresse (parcel-address)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[#7DA0CA] mb-1">Article Stock (parcel-stock=1)</label>
                <select
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                >
                  {INVENTORY_PRESETS.map((item) => (
                    <option key={item.sku} value={item.sku}>
                      {item.sku} — {item.name} ({item.price} MAD)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">Quantité</label>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value) || 1)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 font-mono text-white focus:border-[#5483B3] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] py-2.5 text-xs font-bold text-[#021024] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPending
                ? "Expédition en cours..."
                : `Expédier via Ozon Express (${selectedProduct.price * qty + 50} MAD incl. 50 MAD)`}
            </button>
          </div>

          <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-4 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Résultat Expédition (add-parcel)
              </h4>
              <p className="text-[11px] text-[#7DA0CA] mt-1">
                Déduit le stock FIFO local et génère le Tracking Number Ozon Express.
              </p>
            </div>

            {dispatchResult ? (
              <div className="space-y-2 rounded-xl border border-[#5483B3]/20 p-4 bg-[#052659]/40 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-[#7DA0CA]">Tracking Number:</span>
                  <span className="font-bold text-[#C1E8FF] tabular-nums">{dispatchResult.trackingNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#7DA0CA]">Statut Ozon:</span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#021024]"
                    style={{ backgroundColor: dispatchResult.ozonStatus.badgeHex }}
                  >
                    {dispatchResult.ozonStatus.ozonCode}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#7DA0CA]">Mode:</span>
                  <span className="text-white font-bold">{dispatchResult.mode}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#7DA0CA] py-8 text-center border border-dashed border-[#5483B3]/20 rounded-xl">
                Soumettez le formulaire pour créer un colis Ozon Express.
              </div>
            )}
          </div>
        </form>
      )}

      {/* TAB 2: BULK TRACKING */}
      {activeTab === "TRACKING" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={trackingInput}
              onChange={(e) => setTrackingInput(e.target.value)}
              placeholder="Codes tracking séparés par virgule..."
              className="flex-1 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2.5 text-xs font-mono text-white focus:border-[#5483B3] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleBulkTracking}
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-4 py-2.5 text-xs font-bold text-[#021024] cursor-pointer disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
              <span>Synchroniser Lot (Bulk JSON)</span>
            </button>
          </div>

          {trackingResults.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[#5483B3]/25 bg-[#021024]/80">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#5483B3]/20 bg-[#021024]/95 text-[11px] font-mono uppercase text-[#7DA0CA]">
                    <th className="px-4 py-3">Tracking</th>
                    <th className="px-4 py-3">Statut Ozon</th>
                    <th className="px-4 py-3">Statut Interne</th>
                    <th className="px-4 py-3">Situation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5483B3]/15">
                  {trackingResults.map((item) => (
                    <tr key={item.trackingNumber} className="even:bg-[#021024]/40">
                      <td className="px-4 py-3 font-mono font-bold text-[#C1E8FF] tabular-nums">
                        {item.trackingNumber}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#021024]"
                          style={{ backgroundColor: item.ozonStatus.badgeHex }}
                        >
                          {item.ozonStatus.ozonCode}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-white font-bold">
                        {item.ozonStatus.internalStatus}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{item.situation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 4-STEP BL WORKFLOW */}
      {activeTab === "BL_WORKFLOW" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            {[
              "1. add-delivery-note (Ref)",
              "2. add-parcel-to-delivery-note",
              "3. save-delivery-note",
              "4. PDF Standard / A4 / 10×10",
            ].map((step) => (
              <div
                key={step}
                className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-3 flex items-center gap-2 text-white font-mono"
              >
                <CheckCircle2 className="h-4 w-4 text-[#5483B3] shrink-0" />
                <span>{step}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={blCodesInput}
              onChange={(e) => setBlCodesInput(e.target.value)}
              placeholder="Codes colis à inclure dans le BL..."
              className="flex-1 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2.5 text-xs font-mono text-white focus:border-[#5483B3] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleGenerateBl}
              disabled={isPending}
              className="rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-5 py-2.5 text-xs font-bold text-[#021024] cursor-pointer disabled:opacity-50 transition-colors"
            >
              {isPending ? "Génération BL..." : "Exécuter Workflow BL (4 Étapes)"}
            </button>
          </div>

          {blResult && (
            <div className="rounded-xl bg-[#021024]/90 border border-[#5483B3]/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-white font-bold">
                  BL Référence : <span className="text-[#C1E8FF]">{blResult.ref}</span>
                </span>
                <span className="text-[#7DA0CA] tabular-nums">{blResult.parcelCount} colis inclus</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "PDF Standard (BL)", url: blResult.standardPdfUrl },
                  { label: "Tickets A4 (Multi)", url: blResult.a4TicketsPdfUrl },
                  { label: "Tickets Thermiques 10×10cm", url: blResult.thermal10x10PdfUrl },
                ].map((doc) => (
                  <a
                    key={doc.label}
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-[#052659]/80 border border-[#5483B3]/30 hover:border-[#5483B3] px-4 py-3 text-xs font-bold text-white transition-colors"
                  >
                    <span>{doc.label}</span>
                    <Download className="h-4 w-4 text-[#5483B3]" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: WEBHOOK TESTER & STATUS DICTIONARY */}
      {activeTab === "WEBHOOK" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#7DA0CA] mb-1">orderId / Tracking</label>
                <input
                  type="text"
                  value={whOrderId}
                  onChange={(e) => setWhOrderId(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 font-mono text-white focus:border-[#5483B3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">orderStatus (Ozon)</label>
                <select
                  value={whStatus}
                  onChange={(e) => setWhStatus(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 font-mono text-white focus:border-[#5483B3] focus:outline-none"
                >
                  {Object.keys(OZON_STATUS_DICTIONARY).map((key) => (
                    <option key={key} value={key}>
                      {key} — {OZON_STATUS_DICTIONARY[key].labelFr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestWebhook}
              className="w-full rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] py-2.5 text-xs font-bold text-[#021024] cursor-pointer transition-colors"
            >
              Simuler POST /api/webhooks/ozon-express
            </button>

            {whResponse && (
              <pre className="rounded-xl bg-[#021024] border border-[#5483B3]/30 p-3 text-[11px] font-mono text-[#C1E8FF] overflow-x-auto max-h-56">
                {whResponse}
              </pre>
            )}
          </div>

          <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Dictionnaire Complet des Statuts Ozon Express
            </h4>
            <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
              {Object.values(OZON_STATUS_DICTIONARY).map((st) => (
                <span
                  key={st.ozonCode}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold text-[#021024]"
                  style={{ backgroundColor: st.badgeHex }}
                >
                  <span>{st.ozonCode}</span>
                  <span className="opacity-75">• {st.labelFr}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
