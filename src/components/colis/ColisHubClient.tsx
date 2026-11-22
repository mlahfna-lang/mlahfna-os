"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Package,
  QrCode,
  Plus,
  Search,
  Truck,
  FileText,
  Printer,
  AlertTriangle,
  Clock,
  RefreshCw,
  PhoneCall,
  UserCheck,
  SlidersHorizontal,
  LayoutGrid,
  List,
  MoreHorizontal,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { HOLDING_BRAND_NAMES } from "@/features/carriers/types";
import {
  renderClientCourierPhoneAlert,
  renderCourierUrgentAlert,
} from "@/features/carriers/carrier-sync-engine";
import {
  computeCustomerTrustProfile,
  createColisParcelFromInput,
  createVersionedShipmentParcel,
  getCustodyAgingBucket,
  INITIAL_COLIS_PARCELS,
  isParcelInFiAlGhayeb,
  processColisQrScan,
  recommendCarrierForCity,
} from "@/features/colis/colis-engine";
import type { VirementReconciliationPreview } from "@/features/colis/virement-reconciler";
import type {
  ColisParcelRecord,
  ColisPriorityBadge,
  ColisSubBranch,
  CreateColisOrderInput,
  CustodyAgingBucket,
} from "@/features/colis/types";
import {
  Colis360LifecycleModal,
  CreateColisOrderModal,
  VirementReconciliationModal,
  VisualReturnInspectionModal,
} from "./ColisModals";

const STORAGE_KEY = "mlahfna_colis_hub_v1";

function playScanTone(kind: "SUCCESS" | "WARNING" | "ERROR") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === "SUCCESS" ? "sine" : kind === "WARNING" ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(
      kind === "SUCCESS" ? 880 : kind === "WARNING" ? 440 : 220,
      ctx.currentTime
    );
    if (kind === "SUCCESS") {
      osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.08);
    } else if (kind === "WARNING") {
      osc.frequency.setValueAtTime(360, ctx.currentTime + 0.1);
    }
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

const CARRIER_NAME_MAP: Record<string, string> = {
  "ozon-express": "Ozon Express",
  cathedis: "Cathedis",
  aramex: "Aramex",
};

function getArabicStatusPill(parcel: ColisParcelRecord): {
  label: string;
  cls: string;
} {
  if (parcel.status === "EN_ATTENTE") {
    return {
      label: "في الانتظار",
      cls: "bg-white/10 text-slate-200 border-white/15",
    };
  }
  if (isParcelInFiAlGhayeb(parcel)) {
    const cls =
      parcel.custodyDays > 7
        ? "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35"
        : parcel.custodyDays >= 4
        ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
        : "bg-amber-500/15 text-[#FFA586] border-amber-500/30";
    return {
      label: `في الغايب • ${parcel.custodyDays} أيام`,
      cls,
    };
  }
  if (parcel.status === "FACTURE_VIRE" || parcel.status === "LIVRE_ATTENTE_VIREMENT") {
    return {
      label: "مُسلّمة",
      cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35",
    };
  }
  if (parcel.status === "STOCK_REINTEGRE") {
    return {
      label: "مرتجع مُعاد للمخزون",
      cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35",
    };
  }
  return {
    label: "مرتجع",
    cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
  };
}

function getSettlementLabel(parcel: ColisParcelRecord): {
  label: string;
  cls: string;
} {
  if (parcel.status === "FACTURE_VIRE" && parcel.bankVirementProof?.verified) {
    return { label: "مؤكد بنكي ✓", cls: "text-[#10B981]" };
  }
  if (parcel.status === "LIVRE_ATTENTE_VIREMENT") {
    return { label: "بانتظار الفيرمون", cls: "text-[#FFA586]" };
  }
  return { label: "بانتظار التحصيل", cls: "text-[#94A3B8]" };
}

export function ColisHubClient({
  pageTitle = "قسم الطلبيات (COLIS)",
  defaultViewMode = "TABLE",
}: {
  pageTitle?: string;
  defaultViewMode?: "TABLE" | "KANBAN";
}) {
  const [parcels, setParcels] = useState<ColisParcelRecord[]>(INITIAL_COLIS_PARCELS);
  const [hydrated, setHydrated] = useState(false);

  // View Mode & Collapsible QR Station & Filter Popover
  const [viewMode, setViewMode] = useState<"TABLE" | "KANBAN">(defaultViewMode);
  const [qrStationOpen, setQrStationOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openRowMenuCode, setOpenRowMenuCode] = useState<string | null>(null);

  // QR Scan Station
  const [scanMode, setScanMode] = useState<"RAMASSAGE" | "RETURN_INSPECTION">("RAMASSAGE");
  const [qrInput, setQrInput] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    tone: "emerald" | "red";
    text: string;
  } | null>(null);

  // Sub-Branch & Popover Filters
  const [subBranch, setSubBranch] = useState<ColisSubBranch>("ALL");
  const [custodyAging, setCustodyAging] = useState<CustodyAgingBucket>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [carrierFilter, setCarrierFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState<"ALL" | "PENDING" | "AWAITING_VIREMENT" | "BANK_CONFIRMED">("ALL");
  const [badgeFilter, setBadgeFilter] = useState<ColisPriorityBadge | "ALL">("ALL");

  // Selection & Modals
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [bulkCarrierSlug, setBulkCarrierSlug] = useState("ozon-express");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [virementModalOpen, setVirementModalOpen] = useState(false);
  const [inspectingParcelCode, setInspectingParcelCode] = useState<string | null>(null);
  const [lifecycleParcelCode, setLifecycleParcelCode] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ColisParcelRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setParcels(parsed);
        }
      }
    } catch {
      // Keep INITIAL_COLIS_PARCELS
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parcels));
    } catch {
      // Ignore quota errors
    }
  }, [parcels, hydrated]);

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(null), 4500);
  };

  // Sub-Branch Collections
  const enAttenteParcels = useMemo(
    () => parcels.filter((p) => p.status === "EN_ATTENTE"),
    [parcels]
  );
  const fiAlGhayebParcels = useMemo(
    () => parcels.filter((p) => isParcelInFiAlGhayeb(p)),
    [parcels]
  );
  const livreFacturationParcels = useMemo(
    () =>
      parcels.filter(
        (p) => p.status === "LIVRE_ATTENTE_VIREMENT" || p.status === "FACTURE_VIRE"
      ),
    [parcels]
  );
  const retoursQrParcels = useMemo(
    () =>
      parcels.filter(
        (p) =>
          p.status === "RETOUR_EN_ROUTE" ||
          p.status === "STOCK_REINTEGRE" ||
          p.status === "RETOURS_BLOQUES"
      ),
    [parcels]
  );

  const availableCities = useMemo(
    () => Array.from(new Set(parcels.map((p) => p.city))),
    [parcels]
  );

  const activeFiltersCount = [
    brandFilter !== "ALL",
    cityFilter !== "ALL",
    carrierFilter !== "ALL",
    paymentFilter !== "ALL",
    badgeFilter !== "ALL",
    subBranch === "FI_AL_GHAYEB" && custodyAging !== "ALL",
  ].filter(Boolean).length;

  const sumCod = (list: ColisParcelRecord[]) =>
    list.reduce((acc, p) => acc + p.codAmountMad, 0);

  const visibleParcels = useMemo(() => {
    let base: ColisParcelRecord[] = parcels;
    if (subBranch === "EN_ATTENTE") base = enAttenteParcels;
    else if (subBranch === "FI_AL_GHAYEB") {
      base = fiAlGhayebParcels.filter(
        (p) => custodyAging === "ALL" || getCustodyAgingBucket(p.custodyDays) === custodyAging
      );
    } else if (subBranch === "LIVRE_FACTURATION") {
      base = livreFacturationParcels;
    } else if (subBranch === "RETOURS_QR") {
      base = retoursQrParcels;
    }

    const q = searchQuery.trim().toLowerCase();
    return base.filter((p) => {
      if (brandFilter !== "ALL" && p.brand !== brandFilter) return false;
      if (cityFilter !== "ALL" && p.city !== cityFilter) return false;
      if (carrierFilter !== "ALL" && p.carrierSlug !== carrierFilter) return false;
      if (badgeFilter !== "ALL" && !p.priorityBadges.includes(badgeFilter)) return false;
      if (paymentFilter === "BANK_CONFIRMED" && p.status !== "FACTURE_VIRE") return false;
      if (paymentFilter === "AWAITING_VIREMENT" && p.status !== "LIVRE_ATTENTE_VIREMENT") return false;
      if (
        paymentFilter === "PENDING" &&
        (p.status === "FACTURE_VIRE" || p.status === "LIVRE_ATTENTE_VIREMENT")
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.unifiedCode} ${p.customerName} ${p.activePhone} ${p.sku} ${p.city} ${p.brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    parcels,
    subBranch,
    enAttenteParcels,
    fiAlGhayebParcels,
    livreFacturationParcels,
    retoursQrParcels,
    custodyAging,
    searchQuery,
    brandFilter,
    cityFilter,
    carrierFilter,
    paymentFilter,
    badgeFilter,
  ]);

  // Handlers
  const handleQrScanSubmit = (codeOverride?: string) => {
    const code = (codeOverride ?? qrInput).trim();
    if (!code) return;
    const outcome = processColisQrScan(code, scanMode, parcels);

    if (outcome.kind === "ERROR_ALERT") {
      playScanTone("ERROR");
      setScanFeedback({ tone: "red", text: outcome.messageAr });
      return;
    }
    if (outcome.kind === "DUPLICATE_WARNING") {
      playScanTone("WARNING");
      setScanFeedback({ tone: "red", text: outcome.messageAr });
      return;
    }

    playScanTone("SUCCESS");
    setScanFeedback({ tone: "emerald", text: outcome.messageAr });
    setQrInput("");

    if (outcome.kind === "RAMASSAGE_SUCCESS") {
      setParcels((prev) =>
        prev.map((p) =>
          p.unifiedCode === outcome.updatedParcel.unifiedCode
            ? outcome.updatedParcel
            : p
        )
      );
    } else if (outcome.kind === "OPEN_RETURN_INSPECTION") {
      setInspectingParcelCode(outcome.parcel.unifiedCode);
    }
  };

  const handleCreateOrder = (input: CreateColisOrderInput) => {
    const carrierName = CARRIER_NAME_MAP[input.carrierSlug] ?? input.carrierSlug;
    const created = createColisParcelFromInput(
      input,
      parcels.map((p) => p.unifiedCode),
      carrierName
    );
    setParcels((prev) => [created, ...prev]);
    showToast(`تم إنشاء الطلبية ${created.unifiedCode} بنجاح (في الانتظار).`);
  };

  const handleConfirmRestock = (unifiedCode: string) => {
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? {
              ...p,
              status: "STOCK_REINTEGRE",
              lastSyncAtIso: nowIso,
              returnInspection: {
                status: "STOCK_REINTEGRE",
                scannedAtIso: nowIso,
                inspectedBy: "Widad Belaaissoui / WMS",
                photoMatched: true,
              },
            }
          : p
      )
    );
    playScanTone("SUCCESS");
    showToast(`✅ تم التحقق البصري لـ ${unifiedCode} وإعادته للمخزون.`);
  };

  const handleFlagReturnBlocked = (unifiedCode: string, reason: string) => {
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? {
              ...p,
              status: "RETOURS_BLOQUES",
              lastSyncAtIso: nowIso,
              followUpNote: reason,
              returnInspection: {
                status: "RETOURS_BLOQUES",
                scannedAtIso: nowIso,
                inspectedBy: "Widad Belaaissoui / WMS",
                photoMatched: false,
                discrepancyNote: reason,
              },
            }
          : p
      )
    );
    playScanTone("ERROR");
    showToast(`⚠️ تم تصنيف ${unifiedCode} كـ مرتجع عالق (Retours Bloqués).`);
  };

  const handleMatchVirementPdf = (unifiedCode: string) => {
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? {
              ...p,
              status: "FACTURE_VIRE",
              lastSyncAtIso: nowIso,
              custodyDays: 0,
              bankVirementProof: {
                verified: true,
                bankName: "CIH BANK",
                virementPdfRef: `VIR-CIH-${unifiedCode}.pdf`,
                matchedAtIso: nowIso,
                crbtMad: p.codAmountMad,
                carrierFeesMad: 45,
                netBankAmountMad: Math.max(0, p.codAmountMad - 45),
              },
            }
          : p
      )
    );
    showToast(`✅ تمت مطابقة ${unifiedCode} مع إثبات CIH BANK PDF (مؤكد بنكي ✓).`);
  };

  const handleCreateVersionedShipment = (
    parentCode: string,
    kind: "EXCHANGE" | "RESHIP"
  ) => {
    const parent = parcels.find((p) => p.unifiedCode === parentCode);
    if (!parent) return;
    const next = createVersionedShipmentParcel(
      parent,
      kind,
      parcels.map((p) => p.unifiedCode)
    );
    setParcels((prev) => [next, ...prev]);
    showToast(`✅ تم إنشاء ${next.unifiedCode} مرتبطة بالأصل ${next.parentUnifiedCode}.`);
  };

  const handleCommitApprovedVirement = (preview: VirementReconciliationPreview) => {
    const nowIso = new Date().toISOString();
    const matchedRows = preview.rows.filter((r) => r.status === "EXACT_MATCH");
    const matchedCodes = new Set(matchedRows.map((r) => r.normalizedCode));

    setParcels((prev) =>
      prev.map((p) => {
        if (!matchedCodes.has(p.unifiedCode.toUpperCase())) return p;
        const row = matchedRows.find(
          (r) => r.normalizedCode === p.unifiedCode.toUpperCase()
        );
        return {
          ...p,
          status: "FACTURE_VIRE",
          custodyDays: 0,
          lastSyncAtIso: nowIso,
          bankVirementProof: {
            verified: true,
            bankName: preview.bankName,
            virementPdfRef: preview.fileName,
            matchedAtIso: nowIso,
            crbtMad: row?.crbtMad ?? p.codAmountMad,
            carrierFeesMad: row?.fraisMad ?? 45,
            netBankAmountMad: row?.netMad ?? Math.max(0, p.codAmountMad - 45),
          },
        };
      })
    );
    playScanTone("SUCCESS");
    showToast(`✅ تم اعتماد الفيرمون ${preview.virementId} (${matchedRows.length} طلبية).`);
  };

  const handleManualResendLivre = (unifiedCode: string) => {
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? { ...p, manualResendCount: p.manualResendCount + 1 }
          : p
      )
    );
    showToast(`تمت إعادة إرسال رسالة التسليم للطلبية ${unifiedCode}.`);
  };

  const handleTriggerDualOrLivre = (
    parcel: ColisParcelRecord,
    action: "DUAL_ALERT" | "MARK_LIVRE"
  ) => {
    const nowIso = new Date().toISOString();
    if (action === "DUAL_ALERT") {
      const phone = parcel.livreurPhone ?? `0669${Math.floor(100000 + Math.random() * 899999)}`;
      if (parcel.notifiedLivreurPhone === phone) {
        showToast(`تم إخطار الموزع ${phone} مسبقاً (قفل منع التكرار مفعّل).`);
        return;
      }
      const courierMsg = renderCourierUrgentAlert({
        orderId: parcel.unifiedCode,
        brand: parcel.brand,
        customerName: parcel.customerName,
        customerPhone: parcel.activePhone,
        city: parcel.city,
        address: parcel.exactAddress,
        totalMad: parcel.codAmountMad,
      });
      const clientMsg = renderClientCourierPhoneAlert({
        customerName: parcel.customerName,
        orderId: parcel.unifiedCode,
        brand: parcel.brand,
        livreurPhone: phone,
        livreurName: parcel.livreurName,
      });
      setParcels((prev) =>
        prev.map((p) =>
          p.unifiedCode === parcel.unifiedCode
            ? {
                ...p,
                livreurPhone: phone,
                notifiedLivreurPhone: phone,
                courierAlertSentAtIso: nowIso,
                lastSyncAtIso: nowIso,
                sameChannelLogs: [
                  {
                    id: `dual-${Date.now()}`,
                    channel: p.channel,
                    recipient: p.activePhone,
                    trigger: "DUAL_CLIENT_PHONE",
                    preview: `${clientMsg} | 🚨🚨 ${courierMsg.slice(0, 60)}...`,
                    sentAtIso: nowIso,
                  },
                  ...p.sameChannelLogs,
                ],
              }
            : p
        )
      );
      showToast(`🚨🚨 تم إرسال تنبيه الموزع (${phone}) وإشعار الزبون.`);
      return;
    }

    if (parcel.deliveredNotificationSentAtIso) {
      showToast(`رسالة Livré للطلبية ${parcel.unifiedCode} أُرسلت مسبقاً.`);
      return;
    }
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === parcel.unifiedCode
          ? {
              ...p,
              status: "LIVRE_ATTENTE_VIREMENT",
              deliveredNotificationSentAtIso: nowIso,
              lastSyncAtIso: nowIso,
            }
          : p
      )
    );
    showToast(`✅ تم تحديث ${parcel.unifiedCode} إلى مُسلّمة وإرسال رسالة الدارجة التلقائية.`);
  };

  // Bulk Dock Actions
  const handleBulkSmartDispatch = () => {
    if (selectedCodes.length === 0) return;
    setParcels((prev) =>
      prev.map((p) => {
        if (!selectedCodes.includes(p.unifiedCode)) return p;
        const rec = recommendCarrierForCity(p.city);
        return { ...p, carrierSlug: rec.carrierSlug, carrierName: rec.carrierName };
      })
    );
    showToast(`✅ تم التوزيع الذكي التلقائي لـ ${selectedCodes.length} طلبيات حسب المدينة والبراند.`);
  };

  const handleBulkAssignCarrier = () => {
    if (selectedCodes.length === 0) return;
    const cName = CARRIER_NAME_MAP[bulkCarrierSlug] ?? bulkCarrierSlug;
    setParcels((prev) =>
      prev.map((p) =>
        selectedCodes.includes(p.unifiedCode)
          ? { ...p, carrierSlug: bulkCarrierSlug, carrierName: cName }
          : p
      )
    );
    showToast(`تم تعيين ${cName} لـ ${selectedCodes.length} طلبيات.`);
  };

  const handleBulkBlAndTicket = () => {
    if (selectedCodes.length === 0) return;
    const selected = parcels.filter((p) => selectedCodes.includes(p.unifiedCode));
    const alreadyBl = selected.filter((p) => Boolean(p.blRef));
    if (alreadyBl.length > 0) {
      playScanTone("ERROR");
      showToast(`قفل منع التكرار: الطلبيات (${alreadyBl.map((x) => x.unifiedCode).join(", ")}) لديها BL مسبقاً.`);
      return;
    }
    const nowIso = new Date().toISOString();
    const blRef = `BL-COLIS-${nowIso.slice(0, 10).replace(/-/g, "")}-${String(Date.now()).slice(-3)}`;
    setParcels((prev) =>
      prev.map((p) =>
        selectedCodes.includes(p.unifiedCode)
          ? {
              ...p,
              blRef,
              ticketPrintedAtIso: nowIso,
              ramassageScannedAtIso: p.ramassageScannedAtIso ?? nowIso,
              status: p.status === "EN_ATTENTE" ? "EN_TRANSIT" : p.status,
              lastSyncAtIso: nowIso,
            }
          : p
      )
    );
    playScanTone("SUCCESS");
    showToast(`✅ تم توليد ${blRef} وتجهيز طباعة تيكيت الشحن لـ ${selectedCodes.length} طلبيات.`);
    if (typeof window !== "undefined") window.print();
  };

  const handleBulkEscalateWidad = () => {
    if (selectedCodes.length === 0) return;
    setParcels((prev) =>
      prev.map((p) =>
        selectedCodes.includes(p.unifiedCode)
          ? { ...p, followUpAssignedTo: "Widad Belaaissoui" }
          : p
      )
    );
    showToast(`تم تحويل ${selectedCodes.length} طلبيات للمتابعة — Widad Belaaissoui.`);
  };

  const inspectingParcel = useMemo(
    () => parcels.find((p) => p.unifiedCode === inspectingParcelCode) ?? null,
    [parcels, inspectingParcelCode]
  );

  const lifecycleParcel = useMemo(
    () => parcels.find((p) => p.unifiedCode === lifecycleParcelCode) ?? null,
    [parcels, lifecycleParcelCode]
  );

  const allVisibleSelected =
    visibleParcels.length > 0 &&
    visibleParcels.every((p) => selectedCodes.includes(p.unifiedCode));

  return (
    <div
      className="min-h-screen w-full bg-[#121418] text-white space-y-4 pb-24"
      onClick={() => {
        if (openRowMenuCode) setOpenRowMenuCode(null);
      }}
    >
      {/* ==================================================================== */}
      {/* MAX 2 CLEAN ROWS ABOVE THE TABLE (ELIMINATING STACKED CLUTTER)       */}
      {/* ==================================================================== */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] divide-y divide-[#262A34]">
        {/* ROW 1 — Title, View Switcher & Primary Actions */}
        <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Right (RTL Start): Title + Live 5m Sync Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg font-black text-[#F8FAFC] tracking-tight">
              {pageTitle}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#10B981]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>5m Sync • نشط</span>
            </span>
          </div>

          {/* Left (RTL End): View Switcher | QR Toggle | Virement PDF | + طلبية جديدة */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-[#121418] border border-[#262A34] p-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("TABLE")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                  viewMode === "TABLE" ? "bg-[#262A34] text-white" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>جدول</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("KANBAN")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                  viewMode === "KANBAN" ? "bg-[#262A34] text-white" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>كانبان</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQrStationOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                qrStationOpen
                  ? "bg-[#690C25]/50 border-[#B51A2B] text-[#FFA586]"
                  : "bg-[#121418] border-[#262A34] text-slate-200 hover:border-[#FFA586]"
              }`}
            >
              <QrCode className="h-3.5 w-3.5 text-[#FFA586]" />
              <span>محطة مسح QR ⚡</span>
            </button>

            <button
              type="button"
              onClick={() => setVirementModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-emerald-500/40 hover:border-[#10B981] px-3 py-2 text-xs font-bold text-[#10B981] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>مطابقة فيرمون PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ طلبية جديدة</span>
            </button>
          </div>
        </div>

        {/* ROW 2 — Branch Tabs + Unified Search & Single Filter Popover */}
        <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Right (RTL Start): Clean Horizontal Sub-Branch Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: "ALL", label: "الكل", count: parcels.length, cod: sumCod(parcels) },
                { id: "EN_ATTENTE", label: "في الانتظار", count: enAttenteParcels.length, cod: sumCod(enAttenteParcels) },
                { id: "FI_AL_GHAYEB", label: "في الغايب", count: fiAlGhayebParcels.length, cod: sumCod(fiAlGhayebParcels) },
                { id: "LIVRE_FACTURATION", label: "المُسلّمة والفوترة", count: livreFacturationParcels.length, cod: sumCod(livreFacturationParcels) },
                { id: "RETOURS_QR", label: "المرتجعات والتحقق البصري", count: retoursQrParcels.length, cod: sumCod(retoursQrParcels) },
              ] as const
            ).map((tab) => {
              const active = subBranch === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubBranch(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#690C25]/45 border-[#B51A2B] text-white"
                      : "bg-[#121418] border-[#262A34] text-[#94A3B8] hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span dir="ltr" className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-[#FFA586] tabular-nums">
                    {tab.count}
                  </span>
                  <span dir="ltr" className="hidden xl:inline text-[10px] font-mono text-[#94A3B8] tabular-nums">
                    {tab.cod.toLocaleString("en-US")} MAD
                  </span>
                </button>
              );
            })}
          </div>

          {/* Left (RTL End): Single Smart Search + Single Filter Popover */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-[260px]">
            <div className="relative flex-1 sm:w-72">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالكود الموحد، الزبون، الهاتف، SKU، المدينة..."
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] pr-9 pl-3 py-2 text-xs text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                  activeFiltersCount > 0 || filtersOpen
                    ? "bg-[#690C25]/45 border-[#B51A2B] text-[#FFA586]"
                    : "bg-[#121418] border-[#262A34] text-slate-200 hover:border-slate-500"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>فلاتر ▾</span>
                {activeFiltersCount > 0 && (
                  <span className="rounded-full bg-[#B51A2B] px-1.5 text-[10px] font-mono text-white">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {filtersOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl p-4 z-40 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-[#262A34] pb-2">
                    <span className="font-bold text-white">تصفية الطلبيات</span>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandFilter("ALL");
                        setCityFilter("ALL");
                        setCarrierFilter("ALL");
                        setPaymentFilter("ALL");
                        setBadgeFilter("ALL");
                        setCustodyAging("ALL");
                      }}
                      className="text-[11px] text-[#FFA586] hover:underline cursor-pointer"
                    >
                      إعادة ضبط
                    </button>
                  </div>

                  <div>
                    <label className="block text-[#94A3B8] mb-1">العلامة التجارية</label>
                    <select
                      value={brandFilter}
                      onChange={(e) => setBrandFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">جميع البراندات (7)</option>
                      {HOLDING_BRAND_NAMES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#94A3B8] mb-1">المدينة</label>
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">كل المدن</option>
                      {availableCities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#94A3B8] mb-1">شركة التوصيل</label>
                    <select
                      value={carrierFilter}
                      onChange={(e) => setCarrierFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">كل شركات التوصيل</option>
                      <option value="ozon-express">Ozon Express</option>
                      <option value="cathedis">Cathedis</option>
                      <option value="aramex">Aramex</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#94A3B8] mb-1">حالة التسوية البنكية</label>
                    <select
                      value={paymentFilter}
                      onChange={(e) =>
                        setPaymentFilter(
                          e.target.value as "ALL" | "PENDING" | "AWAITING_VIREMENT" | "BANK_CONFIRMED"
                        )
                      }
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">الكل</option>
                      <option value="PENDING">بانتظار التحصيل</option>
                      <option value="AWAITING_VIREMENT">بانتظار الفيرمون</option>
                      <option value="BANK_CONFIRMED">مؤكد بنكي ✓</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#94A3B8] mb-1">الأولوية / السياق</label>
                    <select
                      value={badgeFilter}
                      onChange={(e) =>
                        setBadgeFilter(e.target.value as ColisPriorityBadge | "ALL")
                      }
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">الكل</option>
                      <option value="URGENT">URGENT 🚨</option>
                      <option value="GROS">GROS (جملة)</option>
                      <option value="CADEAU_PACKAGING">CADEAU</option>
                      <option value="ECHANGE_PARTIEL">ÉCHANGE</option>
                    </select>
                  </div>

                  {subBranch === "FI_AL_GHAYEB" && (
                    <div>
                      <label className="block text-[#94A3B8] mb-1">عمر العهدة في الغايب</label>
                      <select
                        value={custodyAging}
                        onChange={(e) =>
                          setCustodyAging(e.target.value as CustodyAgingBucket)
                        }
                        className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
                      >
                        <option value="ALL">كل المدد</option>
                        <option value="0_3_DAYS">0–3 أيام (عادي)</option>
                        <option value="4_7_DAYS">4–7 أيام (متابعة Widad)</option>
                        <option value="OVER_7_DAYS">+7 أيام (متأخر)</option>
                      </select>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* COLLAPSIBLE SINGLE-LINE QR SCAN BAR (ONLY WHEN TOGGLED) */}
      {qrStationOpen && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] px-4 py-3 space-y-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQrScanSubmit();
            }}
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            <Volume2 className="h-4 w-4 text-[#10B981] shrink-0" />
            <select
              value={scanMode}
              onChange={(e) =>
                setScanMode(e.target.value as "RAMASSAGE" | "RETURN_INSPECTION")
              }
              className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-bold text-white"
            >
              <option value="RAMASSAGE">مسح خروج للموزع (Ramassage)</option>
              <option value="RETURN_INSPECTION">مسح تحقق بصري للمرتجع (Retour QR)</option>
            </select>

            <input
              type="text"
              autoFocus
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="امسح الكود الموحد MLH-2026-XXXX..."
              dir="ltr"
              className="flex-1 min-w-[200px] rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 font-bold text-white cursor-pointer"
            >
              مسح فوري
            </button>
            <button
              type="button"
              onClick={() =>
                handleQrScanSubmit(
                  scanMode === "RAMASSAGE" ? "MLH-2026-4101" : "MLH-2026-4106"
                )
              }
              className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#FFA586] cursor-pointer"
            >
              تجربة ({scanMode === "RAMASSAGE" ? "4101" : "4106"})
            </button>
            <button
              type="button"
              onClick={() => setQrStationOpen(false)}
              className="p-2 text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
          {scanFeedback && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                scanFeedback.tone === "emerald"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                  : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
              }`}
            >
              {scanFeedback.text}
            </div>
          )}
        </div>
      )}

      {actionToast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300 flex items-center justify-between">
          <span>{actionToast}</span>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            className="text-emerald-200 hover:text-white cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 1: HIGH-LEGIBILITY 6-COLUMN ORDERS TABLE                        */}
      {/* ==================================================================== */}
      {viewMode === "TABLE" ? (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#262A34] bg-[#121418]/70 text-[12px] font-mono text-[#94A3B8]">
                  <th className="py-3.5 px-4 text-start">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={() => {
                          if (allVisibleSelected) {
                            setSelectedCodes((prev) =>
                              prev.filter(
                                (c) => !visibleParcels.some((p) => p.unifiedCode === c)
                              )
                            );
                          } else {
                            setSelectedCodes(
                              Array.from(
                                new Set([
                                  ...selectedCodes,
                                  ...visibleParcels.map((p) => p.unifiedCode),
                                ])
                              )
                            );
                          }
                        }}
                        className="accent-[#B51A2B] cursor-pointer"
                        aria-label="تحديد الكل"
                      />
                      <span>الطلبية والبراند</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-4 text-start">الزبون والتوصيل</th>
                  <th className="py-3.5 px-4 text-start">المنتج والـ SKU</th>
                  <th className="py-3.5 px-4 text-end">المبلغ (COD)</th>
                  <th className="py-3.5 px-4 text-start">شركة التوصيل والموزع</th>
                  <th className="py-3.5 px-4 text-end">الحالة والإجراء</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#262A34]">
                {visibleParcels.map((parcel) => {
                  const isSelected = selectedCodes.includes(parcel.unifiedCode);
                  const trust = computeCustomerTrustProfile(
                    parcel.activePhone,
                    parcels,
                    parcel.unifiedCode
                  );
                  const primaryBadge = parcel.priorityBadges[0];
                  const statusPill = getArabicStatusPill(parcel);
                  const settlement = getSettlementLabel(parcel);

                  return (
                    <tr
                      key={parcel.unifiedCode}
                      onClick={() => setLifecycleParcelCode(parcel.unifiedCode)}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      {/* Col 1: الطلبية والبراند */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() =>
                              setSelectedCodes((prev) =>
                                prev.includes(parcel.unifiedCode)
                                  ? prev.filter((c) => c !== parcel.unifiedCode)
                                  : [...prev, parcel.unifiedCode]
                              )
                            }
                            className="mt-1 accent-[#B51A2B] cursor-pointer"
                          />
                          <div className="space-y-1">
                            <div dir="ltr" className="text-[14px] font-bold font-mono text-[#F8FAFC]">
                              {parcel.unifiedCode}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded bg-[#690C25]/70 border border-[#B51A2B]/40 px-2 py-0.5 text-[11px] font-mono font-bold text-[#FFA586]">
                                {parcel.brand}
                              </span>
                              {primaryBadge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    primaryBadge === "URGENT"
                                      ? "bg-[#EF4444]/15 text-[#EF4444]"
                                      : primaryBadge === "GROS"
                                      ? "bg-amber-500/15 text-amber-300"
                                      : "bg-white/10 text-slate-200"
                                  }`}
                                >
                                  {primaryBadge === "CADEAU_PACKAGING"
                                    ? "CADEAU"
                                    : primaryBadge === "ECHANGE_PARTIEL"
                                    ? "ÉCHANGE"
                                    : primaryBadge}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Col 2: الزبون والتوصيل */}
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-bold text-[#F8FAFC]">
                            {parcel.customerName}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              trust.tier === "VIP_TRUSTED"
                                ? "bg-emerald-500/15 text-[#10B981]"
                                : trust.tier === "HIGH_RISK"
                                ? "bg-[#EF4444]/15 text-[#EF4444]"
                                : "bg-white/10 text-[#94A3B8]"
                            }`}
                          >
                            {trust.tier === "VIP_TRUSTED"
                              ? "VIP"
                              : trust.tier === "HIGH_RISK"
                              ? "مخاطر"
                              : "موثوق"}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-[#94A3B8]">
                          {parcel.city} •{" "}
                          <span dir="ltr" className="font-mono tabular-nums">
                            {parcel.activePhone}
                          </span>{" "}
                          • {parcel.preferredDeliveryDate} ({parcel.preferredTimeSlot})
                        </div>
                      </td>

                      {/* Col 3: المنتج والـ SKU */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-10 w-10 rounded-xl border border-white/15 flex items-center justify-center font-mono text-[10px] font-black shrink-0"
                            style={{
                              backgroundColor: parcel.thumbnailBg,
                              color: parcel.thumbnailAccent,
                            }}
                          >
                            ×{parcel.quantity}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-[14px] font-bold text-[#F8FAFC] truncate max-w-[200px]">
                              {parcel.productName}
                            </p>
                            <p dir="ltr" className="text-[12.5px] font-mono text-[#94A3B8]">
                              {parcel.sku} • {parcel.productDimensions} • {parcel.quantity} pcs
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Col 4: المبلغ (COD) */}
                      <td className="py-3.5 px-4 text-end space-y-0.5">
                        <div
                          dir="ltr"
                          className="text-[15px] font-black font-mono text-[#F8FAFC] tabular-nums"
                        >
                          {parcel.codAmountMad.toLocaleString("en-US")} MAD
                        </div>
                        <div className={`text-[12px] font-semibold ${settlement.cls}`}>
                          {settlement.label}
                        </div>
                      </td>

                      {/* Col 5: شركة التوصيل والموزع */}
                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="text-[14px] font-bold text-[#F8FAFC]">
                          {parcel.carrierName}
                        </div>
                        <div className="text-[12.5px] text-[#94A3B8] font-mono tabular-nums">
                          الموزع:{" "}
                          <span dir="ltr" className="text-slate-300">
                            {parcel.livreurPhone ?? "قيد الإسناد"}
                          </span>
                        </div>
                      </td>

                      {/* Col 6: الحالة والإجراء (Minimal ••• Menu) */}
                      <td
                        className="py-3.5 px-4 text-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-2 relative">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${statusPill.cls}`}
                          >
                            {statusPill.label}
                          </span>

                          <button
                            type="button"
                            aria-label="إجراءات سريعة"
                            onClick={() =>
                              setOpenRowMenuCode(
                                openRowMenuCode === parcel.unifiedCode
                                  ? null
                                  : parcel.unifiedCode
                              )
                            }
                            className="h-8 w-8 rounded-lg bg-[#121418] border border-[#262A34] hover:border-slate-500 flex items-center justify-center text-[#94A3B8] hover:text-white cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {openRowMenuCode === parcel.unifiedCode && (
                            <div className="absolute left-0 top-10 w-52 rounded-xl bg-[#1A1D24] border border-[#262A34] shadow-2xl p-1.5 z-40 text-start text-xs space-y-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenRowMenuCode(null);
                                  setLifecycleParcelCode(parcel.unifiedCode);
                                }}
                                className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-white font-semibold cursor-pointer"
                              >
                                عرض دورة الحياة 360°
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenRowMenuCode(null);
                                  handleTriggerDualOrLivre(parcel, "DUAL_ALERT");
                                }}
                                className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-amber-300 font-semibold cursor-pointer"
                              >
                                تنبيه مزدوج 🚨🚨 للموزع والزبون
                              </button>
                              {parcel.status === "EN_TRANSIT" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuCode(null);
                                    handleTriggerDualOrLivre(parcel, "MARK_LIVRE");
                                  }}
                                  className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-[#10B981] font-semibold cursor-pointer"
                                >
                                  تأكيد التسليم (Livré)
                                </button>
                              )}
                              {parcel.status === "RETOUR_EN_ROUTE" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuCode(null);
                                    setInspectingParcelCode(parcel.unifiedCode);
                                  }}
                                  className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-[#EF4444] font-semibold cursor-pointer"
                                >
                                  فحص بصري للمرتجع (QR)
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ==================================================================== */
        /* VIEW 2: KANBAN PIPELINE VIEW (كانبان)                                */
        /* ==================================================================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "في الانتظار", items: enAttenteParcels, accent: "#94A3B8" },
            { title: "في الغايب", items: fiAlGhayebParcels, accent: "#FFA586" },
            { title: "المُسلّمة والفوترة", items: livreFacturationParcels, accent: "#10B981" },
            { title: "المرتجعات والتحقق البصري", items: retoursQrParcels, accent: "#EF4444" },
          ].map((col) => (
            <div
              key={col.title}
              className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#262A34]">
                <span className="text-xs font-bold text-white">{col.title}</span>
                <span
                  dir="ltr"
                  className="rounded-full px-2 py-0.5 text-[11px] font-mono font-bold"
                  style={{ backgroundColor: `${col.accent}22`, color: col.accent }}
                >
                  {col.items.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {col.items.map((p) => (
                  <button
                    key={p.unifiedCode}
                    type="button"
                    onClick={() => setLifecycleParcelCode(p.unifiedCode)}
                    className="w-full text-start rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] p-3 space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span dir="ltr" className="font-mono text-xs font-bold text-white">
                        {p.unifiedCode}
                      </span>
                      <span className="rounded bg-[#690C25]/70 px-1.5 py-0.5 text-[10px] font-mono text-[#FFA586]">
                        {p.brand}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200">{p.customerName}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>{p.city} • {p.carrierName}</span>
                      <span dir="ltr" className="font-mono font-bold text-[#10B981] tabular-nums">
                        {p.codAmountMad.toLocaleString("en-US")} MAD
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================================================================== */}
      {/* FLOATING BOTTOM BULK ACTION DOCK (1+ SELECTED)                       */}
      {/* ==================================================================== */}
      {selectedCodes.length > 0 && (
        <div className="fixed bottom-5 inset-x-4 z-40 mx-auto max-w-5xl rounded-2xl bg-[#1A1D24]/95 backdrop-blur-xl border border-[#262A34] p-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="rounded-full bg-[#B51A2B] px-3 py-1 font-mono font-black text-white tabular-nums">
            {selectedCodes.length} محددة
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBulkSmartDispatch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#FFA586]/40 px-3 py-1.5 font-bold text-[#FFA586] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>توزيع ذكي تلقائي</span>
            </button>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#121418] border border-[#262A34] p-1">
              <select
                value={bulkCarrierSlug}
                onChange={(e) => setBulkCarrierSlug(e.target.value)}
                className="bg-transparent px-2 py-0.5 text-white focus:outline-none"
              >
                <option value="ozon-express" className="bg-[#121418]">Ozon Express</option>
                <option value="cathedis" className="bg-[#121418]">Cathedis</option>
                <option value="aramex" className="bg-[#121418]">Aramex</option>
              </select>
              <button
                type="button"
                onClick={handleBulkAssignCarrier}
                className="rounded-lg bg-[#262A34] hover:bg-slate-700 px-2.5 py-1 font-bold text-white cursor-pointer"
              >
                تعيين
              </button>
            </div>

            <button
              type="button"
              onClick={handleBulkBlAndTicket}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-3 py-1.5 font-bold text-white cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>توليد BL + طباعة تيكيت جماعي</span>
            </button>

            <button
              type="button"
              onClick={handleBulkEscalateWidad}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-1.5 font-bold text-amber-300 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>تحويل للمتابعة — Widad</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCodes([])}
              className="text-[#94A3B8] hover:text-white px-2 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* MODALS & 78vw EXECUTIVE 360° SLIDE-OVER DRAWER */}
      <CreateColisOrderModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateOrder}
      />

      <VisualReturnInspectionModal
        parcel={inspectingParcel}
        onClose={() => setInspectingParcelCode(null)}
        onConfirmRestock={handleConfirmRestock}
        onFlagBlocked={handleFlagReturnBlocked}
      />

      <Colis360LifecycleModal
        parcel={lifecycleParcel}
        onClose={() => setLifecycleParcelCode(null)}
        onMatchVirementPdf={handleMatchVirementPdf}
        onManualResendLivre={handleManualResendLivre}
        onCreateVersionedShipment={handleCreateVersionedShipment}
      />

      <VirementReconciliationModal
        isOpen={virementModalOpen}
        onClose={() => setVirementModalOpen(false)}
        parcels={parcels}
        onCommitApprovedVirement={handleCommitApprovedVirement}
      />
    </div>
  );
}
