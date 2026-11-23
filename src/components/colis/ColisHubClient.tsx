"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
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
  PhoneCall,
  UserCheck,
  SlidersHorizontal,
  LayoutGrid,
  List,
  MoreHorizontal,
  Sparkles,
  Volume2,
  Wallet,
  CheckCircle2,
  Eye,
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
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";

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
  daysTag?: string;
  cls: string;
  dotCls: string;
  pulse: boolean;
} {
  if (parcel.status === "EN_ATTENTE") {
    return {
      label: "في الانتظار",
      cls: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35",
      dotCls: "bg-[#F59E0B]",
      pulse: true,
    };
  }
  if (isParcelInFiAlGhayeb(parcel)) {
    if (parcel.custodyDays > 7) {
      return {
        label: "في الغايب",
        daysTag: `${parcel.custodyDays}d`,
        cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40",
        dotCls: "bg-[#EF4444]",
        pulse: true,
      };
    }
    if (parcel.custodyDays >= 4) {
      return {
        label: "في الغايب",
        daysTag: `${parcel.custodyDays}d`,
        cls: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40",
        dotCls: "bg-[#F59E0B]",
        pulse: true,
      };
    }
    return {
      label: "في الغايب",
      daysTag: `${parcel.custodyDays}d`,
      cls: "bg-[#FFA586]/15 text-[#FFA586] border-[#FFA586]/35",
      dotCls: "bg-[#FFA586]",
      pulse: true,
    };
  }
  if (parcel.status === "FACTURE_VIRE" || parcel.status === "LIVRE_ATTENTE_VIREMENT") {
    return {
      label: "مؤكد • مُسلّمة",
      cls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35",
      dotCls: "bg-[#10B981]",
      pulse: parcel.status === "LIVRE_ATTENTE_VIREMENT",
    };
  }
  if (parcel.status === "STOCK_REINTEGRE") {
    return {
      label: "مرتجع بالمخزون",
      cls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35",
      dotCls: "bg-[#10B981]",
      pulse: false,
    };
  }
  return {
    label: "ملغى / مرتجع",
    cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
    dotCls: "bg-[#EF4444]",
    pulse: true,
  };
}

function getSettlementLabel(parcel: ColisParcelRecord): {
  label: string;
  cls: string;
  dotCls: string;
} {
  if (parcel.status === "FACTURE_VIRE" && parcel.bankVirementProof?.verified) {
    return {
      label: "مؤكد بنكي ✓",
      cls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
      dotCls: "bg-[#10B981]",
    };
  }
  if (parcel.status === "LIVRE_ATTENTE_VIREMENT") {
    return {
      label: "بانتظار التحويل",
      cls: "bg-[#FFA586]/15 text-[#FFA586] border-[#FFA586]/30",
      dotCls: "bg-[#FFA586]",
    };
  }
  return {
    label: "بانتظار التحصيل",
    cls: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30",
    dotCls: "bg-[#F59E0B]",
  };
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
  const searchInputRef = useRef<HTMLInputElement | null>(null);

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
  const [paymentFilter, setPaymentFilter] = useState<
    "ALL" | "PENDING" | "AWAITING_VIREMENT" | "BANK_CONFIRMED"
  >("ALL");
  const [badgeFilter, setBadgeFilter] = useState<ColisPriorityBadge | "ALL">("ALL");
  const [followUpOnly, setFollowUpOnly] = useState(false);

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

  // ⌘K / Ctrl+K shortcut to focus the unified orders search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (searchInputRef.current) {
          e.preventDefault();
          searchInputRef.current.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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

  // Live KPI Command Strip Aggregations
  const pendingCodParcels = useMemo(
    () =>
      parcels.filter(
        (p) =>
          p.status !== "FACTURE_VIRE" &&
          p.status !== "STOCK_REINTEGRE" &&
          p.status !== "RETOURS_BLOQUES"
      ),
    [parcels]
  );

  const followUpDelayedParcels = useMemo(
    () =>
      parcels.filter(
        (p) =>
          p.custodyDays >= 4 ||
          p.status === "REPORTE" ||
          p.status === "RETOURS_BLOQUES" ||
          p.status === "RETOUR_EN_ROUTE"
      ),
    [parcels]
  );

  const confirmedAndTransitRate = useMemo(() => {
    if (parcels.length === 0) return 0;
    const activeConfirmed = livreFacturationParcels.length + fiAlGhayebParcels.length;
    return Math.round((activeConfirmed / parcels.length) * 1000) / 10;
  }, [parcels.length, livreFacturationParcels.length, fiAlGhayebParcels.length]);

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
    followUpOnly,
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
      if (
        followUpOnly &&
        !(
          p.custodyDays >= 4 ||
          p.status === "REPORTE" ||
          p.status === "RETOURS_BLOQUES" ||
          p.status === "RETOUR_EN_ROUTE"
        )
      ) {
        return false;
      }
      if (paymentFilter === "BANK_CONFIRMED" && p.status !== "FACTURE_VIRE") return false;
      if (paymentFilter === "AWAITING_VIREMENT" && p.status !== "LIVRE_ATTENTE_VIREMENT")
        return false;
      if (
        paymentFilter === "PENDING" &&
        (p.status === "FACTURE_VIRE" || p.status === "LIVRE_ATTENTE_VIREMENT")
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.unifiedCode} ${p.customerName} ${p.activePhone} ${p.sku} ${p.productName} ${p.city} ${p.brand} ${p.carrierName} ${p.blRef ?? ""}`.toLowerCase();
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
    followUpOnly,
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
    showToast(`✅ تم اعتماد التحويل البنكي ${preview.virementId} (${matchedRows.length} طلبية).`);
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
      showToast(
        `قفل منع التكرار: الطلبيات (${alreadyBl.map((x) => x.unifiedCode).join(", ")}) لديها BL مسبقاً.`
      );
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

  const wholesaleCount = useMemo(
    () =>
      parcels.filter(
        (p) =>
          p.orderType === "WHOLESALE" ||
          p.priorityBadges.includes("GROS") ||
          p.quantity >= 5
      ).length,
    [parcels]
  );

  return (
    <div
      className="min-h-screen w-full bg-[#0B0B0C] text-white font-sans leading-relaxed space-y-5 pb-28 relative"
      onClick={() => {
        if (openRowMenuCode) setOpenRowMenuCode(null);
      }}
    >
      {/* Subtle Ambient Crystal Glow */}
      <div className="pointer-events-none fixed top-10 right-1/4 h-96 w-96 rounded-full bg-[#B51A2B]/12 blur-[150px] -z-10" />
      <div className="pointer-events-none fixed bottom-10 left-1/4 h-96 w-96 rounded-full bg-[#FFA586]/8 blur-[160px] -z-10" />

      {/* ==================================================================== */}
      {/* 1. KPI COMMAND STRIP (4 MODERN YOUTHFUL CRYSTAL GLASS KPI CARDS)     */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: إجمالي الطلبيات */}
        <button
          type="button"
          onClick={() => {
            setSubBranch("ALL");
            setFollowUpOnly(false);
            setPaymentFilter("ALL");
          }}
          className={`group relative overflow-hidden text-start rounded-2xl backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
            subBranch === "ALL" && !followUpOnly && paymentFilter === "ALL"
              ? "bg-[#161922]/90 border-[#B51A2B]/50 shadow-[0_10px_30px_-10px_rgba(181,26,43,0.28)]"
              : "bg-[#121418]/75 border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#B51A2B]/40"
          }`}
        >
          <div className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#B51A2B]/20 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-200" />
          <span className="absolute inset-y-2 right-0 w-1 rounded-l-full bg-gradient-to-b from-[#B51A2B] to-[#690C25] opacity-85 group-hover:opacity-100" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-white/85">إجمالي الطلبيات</span>
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#B51A2B]/25 to-[#690C25]/20 border border-[#B51A2B]/35 flex items-center justify-center text-[#FFA586] shadow-[0_0_15px_rgba(181,26,43,0.2)]">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              className="text-2xl font-bold font-mono text-white tabular-nums tracking-tight"
            >
              {parcels.length}
            </span>
            <span
              dir="ltr"
              className="rounded-full bg-[#FFA586]/10 border border-[#FFA586]/25 px-2.5 py-0.5 text-xs font-mono font-semibold text-[#FFA586] tabular-nums"
            >
              {sumCod(parcels).toLocaleString("en-US")} MAD
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-xs text-white/70">
            <span>
              جملة:{" "}
              <strong dir="ltr" className="font-mono font-semibold text-[#FFA586] tabular-nums">
                {wholesaleCount}
              </strong>{" "}
              • تقسيط:{" "}
              <strong dir="ltr" className="font-mono font-semibold text-slate-200 tabular-nums">
                {Math.max(0, parcels.length - wholesaleCount)}
              </strong>
            </span>
            <span className="rounded-full bg-[#10B981]/10 border border-[#10B981]/25 px-2 py-0.5 text-[11px] font-medium text-[#10B981]">
              <span dir="ltr" className="font-mono tabular-nums">7</span> براندات
            </span>
          </div>
        </button>

        {/* KPI 2: مبالغ التحصيل COD */}
        <button
          type="button"
          onClick={() => {
            setSubBranch("ALL");
            setFollowUpOnly(false);
            setPaymentFilter((prev) => (prev === "PENDING" ? "ALL" : "PENDING"));
          }}
          className={`group relative overflow-hidden text-start rounded-2xl backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
            paymentFilter === "PENDING"
              ? "bg-[#161922]/90 border-[#FFA586]/50 shadow-[0_10px_30px_-10px_rgba(255,165,134,0.22)]"
              : "bg-[#121418]/75 border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#FFA586]/40"
          }`}
        >
          <div className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#FFA586]/15 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-200" />
          <span className="absolute inset-y-2 right-0 w-1 rounded-l-full bg-gradient-to-b from-[#FFA586] to-[#B51A2B] opacity-80 group-hover:opacity-100" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-white/85">مبالغ التحصيل COD</span>
            <span className="h-9 w-9 rounded-xl bg-[#FFA586]/15 border border-[#FFA586]/35 flex items-center justify-center text-[#FFA586] shadow-[0_0_15px_rgba(255,165,134,0.18)]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              className="text-2xl font-bold font-mono text-[#FFA586] tabular-nums tracking-tight"
            >
              {sumCod(pendingCodParcels).toLocaleString("en-US")}{" "}
              <span className="text-xs font-semibold text-white/70">MAD</span>
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-xs text-white/70">
            <span>
              قيد التحصيل:{" "}
              <strong dir="ltr" className="font-mono font-semibold text-white tabular-nums">
                {pendingCodParcels.length}
              </strong>{" "}
              طلبية
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#F59E0B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <span>COD نشط</span>
            </span>
          </div>
        </button>

        {/* KPI 3: نسبة التأكيد والتوصيل */}
        <button
          type="button"
          onClick={() => {
            setFollowUpOnly(false);
            setSubBranch((prev) =>
              prev === "LIVRE_FACTURATION" ? "ALL" : "LIVRE_FACTURATION"
            );
          }}
          className={`group relative overflow-hidden text-start rounded-2xl backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
            subBranch === "LIVRE_FACTURATION"
              ? "bg-[#161922]/90 border-[#10B981]/50 shadow-[0_10px_30px_-10px_rgba(16,185,129,0.22)]"
              : "bg-[#121418]/75 border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#10B981]/40"
          }`}
        >
          <div className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#10B981]/15 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-200" />
          <span className="absolute inset-y-2 right-0 w-1 rounded-l-full bg-[#10B981] opacity-80 group-hover:opacity-100" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-white/85">نسبة التأكيد والتوصيل</span>
            <span className="h-9 w-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.18)]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              className="text-2xl font-bold font-mono text-[#10B981] tabular-nums tracking-tight"
            >
              {confirmedAndTransitRate}%
            </span>
            <span className="text-xs font-medium text-slate-300">
              <strong dir="ltr" className="font-mono font-semibold text-white tabular-nums">
                {livreFacturationParcels.length}
              </strong>{" "}
              مُسلّمة •{" "}
              <strong dir="ltr" className="font-mono font-semibold text-[#FFA586] tabular-nums">
                {fiAlGhayebParcels.length}
              </strong>{" "}
              بالطريق
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-xs text-white/70">
            <span>
              مؤكد بنكي:{" "}
              <strong dir="ltr" className="font-mono font-semibold text-[#10B981] tabular-nums">
                {parcels.filter((p) => p.status === "FACTURE_VIRE").length}
              </strong>
            </span>
            <span
              dir="ltr"
              className="rounded-full bg-[#10B981]/10 border border-[#10B981]/25 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-[#10B981] tabular-nums"
            >
              5m SYNC
            </span>
          </div>
        </button>

        {/* KPI 4: متابعة وتأخيرات (Widad Belaaissoui Queue) */}
        <button
          type="button"
          onClick={() => {
            setSubBranch("ALL");
            setFollowUpOnly((prev) => !prev);
          }}
          className={`group relative overflow-hidden text-start rounded-2xl backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
            followUpOnly
              ? "bg-[#1A1D24]/95 border-[#EF4444]/60 shadow-[0_10px_30px_-10px_rgba(239,68,68,0.28)]"
              : "bg-[#121418]/75 border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#EF4444]/40"
          }`}
        >
          <div className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#EF4444]/15 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-200" />
          <span className="absolute inset-y-2 right-0 w-1 rounded-l-full bg-[#EF4444] opacity-85 group-hover:opacity-100" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-white/85">متابعة وتأخيرات</span>
            <span className="h-9 w-9 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/35 flex items-center justify-center text-[#EF4444] shadow-[0_0_15px_rgba(239,68,68,0.18)]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              className="text-2xl font-bold font-mono text-[#EF4444] tabular-nums tracking-tight"
            >
              {followUpDelayedParcels.length}
            </span>
            <span
              dir="ltr"
              className="rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/25 px-2.5 py-0.5 text-xs font-mono font-semibold text-[#F59E0B] tabular-nums"
            >
              {sumCod(followUpDelayedParcels).toLocaleString("en-US")} MAD
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between gap-2 text-xs text-white/70">
            <span className="truncate">خلية المتابعة • Widad</span>
            <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#EF4444]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-pulse" />
              <span>تنبيه SLA</span>
            </span>
          </div>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* 2. UNIFIED DARK CRYSTAL GLASS TOOLBAR                                */}
      {/* ==================================================================== */}
      <div className="rounded-2xl bg-[#121418]/75 backdrop-blur-md border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] divide-y divide-white/[0.06]">
        {/* ROW 1 — Title, Instant Search (⌘K), Print/PDF, QR, Virement & + طلبية جديدة */}
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3.5">
          {/* Right (RTL Start): Title + Live 5m Sync Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
              {pageTitle}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-3 py-1 text-[11px] font-medium text-[#10B981] shadow-[0_0_14px_rgba(16,185,129,0.16)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span dir="ltr" className="font-mono font-semibold tabular-nums">5m Sync</span>
              <span>• نشط</span>
            </span>
          </div>

          {/* Center: Instant Search with ⌘K / Ctrl+K shortcut */}
          <div className="relative flex-1 min-w-[260px] max-w-md">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث فوري بالكود (MLH-2026)، الزبون، الهاتف، SKU، المدينة..."
              className="w-full rounded-xl bg-[#0B0B0C]/90 border border-white/[0.08] pr-10 pl-14 py-2.5 text-xs font-normal text-white placeholder:text-white/55 focus:border-[#B51A2B] focus:shadow-[0_0_18px_rgba(181,26,43,0.22)] focus:outline-none transition-all duration-200 ease-out"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/65 hover:text-white cursor-pointer"
                aria-label="مسح البحث"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd
                dir="ltr"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 rounded-lg bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-[10px] font-mono text-white/65 tabular-nums"
              >
                ⌘K
              </kbd>
            )}
          </div>

          {/* Left (RTL End): View Switcher | QR Toggle | Virement PDF | Print | + طلبية جديدة */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-[#0B0B0C]/85 border border-white/[0.08] p-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("TABLE")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all duration-200 ease-out cursor-pointer ${
                  viewMode === "TABLE"
                    ? "bg-gradient-to-l from-[#B51A2B] to-[#690C25] text-white shadow-[0_0_14px_rgba(181,26,43,0.35)]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>جدول</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("KANBAN")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all duration-200 ease-out cursor-pointer ${
                  viewMode === "KANBAN"
                    ? "bg-gradient-to-l from-[#B51A2B] to-[#690C25] text-white shadow-[0_0_14px_rgba(181,26,43,0.35)]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>كانبان</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQrStationOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition-all duration-200 ease-out active:scale-[0.98] ${
                qrStationOpen
                  ? "bg-[#690C25]/65 border-[#B51A2B] text-[#FFA586] shadow-[0_0_16px_rgba(181,26,43,0.28)]"
                  : "bg-[#0B0B0C]/80 border-white/[0.08] text-slate-200 hover:border-[#FFA586]/60 hover:bg-[#1A1D24]/80"
              }`}
            >
              <QrCode className="h-3.5 w-3.5 text-[#FFA586]" />
              <span>مسح QR ⚡</span>
            </button>

            <button
              type="button"
              onClick={() => setVirementModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0B0C]/80 border border-[#10B981]/35 hover:border-[#10B981] hover:bg-[#10B981]/10 px-3.5 py-2 text-xs font-medium text-[#10B981] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>مطابقة التحويل PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0B0C]/80 border border-white/[0.08] hover:border-white/25 hover:bg-[#1A1D24]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer"
              title="طباعة وتصدير لائحة الطلبيات"
            >
              <Printer className="h-3.5 w-3.5 text-[#FFA586]" />
              <span className="hidden sm:inline">طباعة / PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] hover:from-[#cc1f32] hover:to-[#7e102e] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_22px_rgba(181,26,43,0.4)] hover:shadow-[0_0_28px_rgba(181,26,43,0.55)] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ طلبية جديدة</span>
            </button>
          </div>
        </div>

        {/* ROW 2 — Soft Rounded-Full Brand Pills (All + 7 Brands), Courier Pills, Sub-Branch Status Tabs & Filter Popover */}
        <div className="px-5 py-3.5 flex flex-col gap-3">
          {/* Sub-Row 2A: Brand Pills + Courier Quick Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand Pills: All + 7 Holding Brands */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <span className="text-xs font-medium text-white/70 ml-1 shrink-0">
                البراند:
              </span>
              <button
                type="button"
                onClick={() => setBrandFilter("ALL")}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-200 ease-out cursor-pointer ${
                  brandFilter === "ALL"
                    ? "bg-gradient-to-l from-[#B51A2B] to-[#690C25] border-[#B51A2B] text-white shadow-[0_0_16px_rgba(181,26,43,0.32)]"
                    : "bg-[#0B0B0C]/75 border-white/[0.07] text-white/70 hover:text-white hover:border-white/20"
                }`}
              >
                <span>الكل</span>
                <span dir="ltr" className="font-mono text-[10px] opacity-90 tabular-nums">
                  ({parcels.length})
                </span>
              </button>
              {HOLDING_BRAND_NAMES.map((brand) => {
                const active = brandFilter === brand;
                const count = parcels.filter((p) => p.brand === brand).length;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() =>
                      setBrandFilter((prev) => (prev === brand ? "ALL" : brand))
                    }
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-mono font-semibold transition-all duration-200 ease-out cursor-pointer ${
                      active
                        ? "bg-[#690C25]/85 border-[#B51A2B] text-[#FFA586] shadow-[0_0_16px_rgba(181,26,43,0.32)]"
                        : "bg-[#0B0B0C]/75 border-white/[0.07] text-slate-300 hover:text-white hover:border-[#B51A2B]/40"
                    }`}
                  >
                    <span>{brand}</span>
                    <span dir="ltr" className="text-[10px] text-white/60 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Courier Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <Truck className="h-3.5 w-3.5 text-[#FFA586] shrink-0 ml-1" />
              {(
                [
                  { slug: "ALL", label: "كل الشركات", isLatin: false },
                  { slug: "ozon-express", label: "Ozon Express", isLatin: true },
                  { slug: "cathedis", label: "Cathedis", isLatin: true },
                  { slug: "aramex", label: "Aramex", isLatin: true },
                ] as const
              ).map((c) => {
                const active = carrierFilter === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() =>
                      setCarrierFilter((prev) =>
                        prev === c.slug && c.slug !== "ALL" ? "ALL" : c.slug
                      )
                    }
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-200 ease-out cursor-pointer ${
                      c.isLatin ? "font-mono" : "font-sans"
                    } ${
                      active
                        ? "bg-[#FFA586]/15 border-[#FFA586]/50 text-[#FFA586] shadow-[0_0_14px_rgba(255,165,134,0.2)]"
                        : "bg-[#0B0B0C]/75 border-white/[0.07] text-white/70 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sub-Row 2B: Operational Status Sub-Branches + Advanced Filters Popover */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/[0.05]">
            <div className="flex items-center gap-2 overflow-x-auto">
              {(
                [
                  { id: "ALL", label: "الكل", count: parcels.length, cod: sumCod(parcels) },
                  {
                    id: "EN_ATTENTE",
                    label: "في الانتظار",
                    count: enAttenteParcels.length,
                    cod: sumCod(enAttenteParcels),
                  },
                  {
                    id: "FI_AL_GHAYEB",
                    label: "في الغايب",
                    count: fiAlGhayebParcels.length,
                    cod: sumCod(fiAlGhayebParcels),
                  },
                  {
                    id: "LIVRE_FACTURATION",
                    label: "المُسلّمة والفوترة",
                    count: livreFacturationParcels.length,
                    cod: sumCod(livreFacturationParcels),
                  },
                  {
                    id: "RETOURS_QR",
                    label: "المرتجعات وفحص QR",
                    count: retoursQrParcels.length,
                    cod: sumCod(retoursQrParcels),
                  },
                ] as const
              ).map((tab) => {
                const active = subBranch === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSubBranch(tab.id)}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ease-out cursor-pointer ${
                      active
                        ? "bg-gradient-to-l from-[#690C25]/80 to-[#B51A2B]/60 border-[#B51A2B] text-white shadow-[0_0_16px_rgba(181,26,43,0.28),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
                        : "bg-[#0B0B0C]/75 border-white/[0.07] text-white/70 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      dir="ltr"
                      className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#FFA586] tabular-nums"
                    >
                      {tab.count}
                    </span>
                    <span
                      dir="ltr"
                      className="hidden xl:inline text-[10px] font-mono text-white/65 tabular-nums"
                    >
                      {tab.cod.toLocaleString("en-US")} MAD
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Advanced Filter Popover Trigger */}
            <div className="relative flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBrandFilter("ALL");
                    setCityFilter("ALL");
                    setCarrierFilter("ALL");
                    setPaymentFilter("ALL");
                    setBadgeFilter("ALL");
                    setCustodyAging("ALL");
                    setFollowUpOnly(false);
                  }}
                  className="text-[11px] font-medium text-[#FFA586] hover:underline cursor-pointer"
                >
                  مسح الفلاتر (
                  <span dir="ltr" className="font-mono tabular-nums">
                    {activeFiltersCount}
                  </span>
                  )
                </button>
              )}

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                  activeFiltersCount > 0 || filtersOpen
                    ? "bg-[#690C25]/55 border-[#B51A2B] text-[#FFA586]"
                    : "bg-[#0B0B0C]/80 border-white/[0.08] text-slate-200 hover:border-white/25"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>تصفية ▾</span>
                {activeFiltersCount > 0 && (
                  <span
                    dir="ltr"
                    className="rounded-full bg-[#B51A2B] px-1.5 text-[10px] font-mono text-white tabular-nums"
                  >
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {filtersOpen && (
                <div className="absolute left-0 top-10 w-72 rounded-2xl bg-[#1A1D24]/95 backdrop-blur-xl border border-white/[0.1] shadow-2xl p-4 z-40 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                    <span className="font-semibold text-white">تصفية الطلبيات</span>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandFilter("ALL");
                        setCityFilter("ALL");
                        setCarrierFilter("ALL");
                        setPaymentFilter("ALL");
                        setBadgeFilter("ALL");
                        setCustodyAging("ALL");
                        setFollowUpOnly(false);
                      }}
                      className="text-[11px] font-medium text-[#FFA586] hover:underline cursor-pointer"
                    >
                      إعادة ضبط
                    </button>
                  </div>

                  <div>
                    <label className="block text-white/70 mb-1">العلامة التجارية</label>
                    <select
                      value={brandFilter}
                      onChange={(e) => setBrandFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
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
                    <label className="block text-white/70 mb-1">المدينة</label>
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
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
                    <label className="block text-white/70 mb-1">شركة التوصيل</label>
                    <select
                      value={carrierFilter}
                      onChange={(e) => setCarrierFilter(e.target.value)}
                      className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">كل شركات التوصيل</option>
                      <option value="ozon-express">Ozon Express</option>
                      <option value="cathedis">Cathedis</option>
                      <option value="aramex">Aramex</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white/70 mb-1">حالة التسوية البنكية</label>
                    <select
                      value={paymentFilter}
                      onChange={(e) =>
                        setPaymentFilter(
                          e.target.value as
                            | "ALL"
                            | "PENDING"
                            | "AWAITING_VIREMENT"
                            | "BANK_CONFIRMED"
                        )
                      }
                      className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">الكل</option>
                      <option value="PENDING">بانتظار التحصيل</option>
                      <option value="AWAITING_VIREMENT">بانتظار التحويل</option>
                      <option value="BANK_CONFIRMED">مؤكد بنكي ✓</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white/70 mb-1">الأولوية / نوع الطلبية</label>
                    <select
                      value={badgeFilter}
                      onChange={(e) =>
                        setBadgeFilter(e.target.value as ColisPriorityBadge | "ALL")
                      }
                      className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
                    >
                      <option value="ALL">الكل</option>
                      <option value="URGENT">عاجل (URGENT)</option>
                      <option value="GROS">جملة (GROS)</option>
                      <option value="CADEAU_PACKAGING">تغليف هدية (CADEAU)</option>
                      <option value="ECHANGE_PARTIEL">استبدال (ÉCHANGE)</option>
                    </select>
                  </div>

                  {subBranch === "FI_AL_GHAYEB" && (
                    <div>
                      <label className="block text-white/70 mb-1">مدة التوصيل (في الغايب)</label>
                      <select
                        value={custodyAging}
                        onChange={(e) =>
                          setCustodyAging(e.target.value as CustodyAgingBucket)
                        }
                        className="w-full rounded-xl bg-[#121418] border border-white/[0.1] px-2.5 py-1.5 text-white"
                      >
                        <option value="ALL">كل المدد</option>
                        <option value="0_3_DAYS">0–3 أيام (طبيعي)</option>
                        <option value="4_7_DAYS">4–7 أيام (متابعة Widad)</option>
                        <option value="OVER_7_DAYS">+7 أيام (تأخير حرج)</option>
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
        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-[#B51A2B]/40 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] px-4 py-3 space-y-2.5">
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
              className="rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-medium text-white"
            >
              <option value="RAMASSAGE">مسح تسليم للموزع (Ramassage)</option>
              <option value="RETURN_INSPECTION">مسح فحص المرتجع (Retour QR)</option>
            </select>

            <input
              type="text"
              autoFocus
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="امسح الكود الموحد MLH-2026-XXXX..."
              dir="ltr"
              className="flex-1 min-w-[200px] rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-4 py-2 font-semibold text-white cursor-pointer"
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
              className="rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-[#FFA586] cursor-pointer tabular-nums"
            >
              تجربة ({scanMode === "RAMASSAGE" ? "4101" : "4106"})
            </button>
            <button
              type="button"
              onClick={() => setQrStationOpen(false)}
              className="p-2 text-white/65 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
          {scanFeedback && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                scanFeedback.tone === "emerald"
                  ? "bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]"
                  : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
              }`}
            >
              {scanFeedback.text}
            </div>
          )}
        </div>
      )}

      {actionToast && (
        <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-2.5 text-xs font-medium text-[#10B981] flex items-center justify-between">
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
      {/* 3. GLASS ORDER CARDS / ROWS (DARK CRYSTAL GLASSMORPHISM WORKSPACE)   */}
      {/* ==================================================================== */}
      {viewMode === "TABLE" ? (
        <div className="space-y-2.5">
          {/* Column Header Bar */}
          <div className="hidden lg:grid lg:grid-cols-[1.5fr_2.2fr_2.6fr_1.6fr_1.45fr_1.55fr] items-center gap-3 rounded-xl bg-[#121418]/90 backdrop-blur-md border border-white/[0.06] px-4 py-3 text-xs font-semibold text-white/70">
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
              <span>كود الطلبية والبراند</span>
            </div>
            <div>الزبون وموعد التوصيل</div>
            <div>المنتج والمقاس (جملة / تقسيط)</div>
            <div>شركة التوصيل والتتبع</div>
            <div className="text-end">مبلغ التحصيل (COD)</div>
            <div className="text-end">الحالة والإجراء</div>
          </div>

          {visibleParcels.length === 0 ? (
            <div className="rounded-2xl bg-[#121418]/75 backdrop-blur-md border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-12 text-center space-y-2.5">
              <Package className="h-9 w-9 text-[#FFA586]/80 mx-auto" />
              <p className="text-sm font-semibold text-white">
                لا توجد طلبيات مطابقة لمعايير البحث أو التصفية الحالية
              </p>
              <p className="text-xs text-white/65">
                جرّب تغيير البراند أو شركة التوصيل أو مسح كلمات البحث.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleParcels.map((parcel, idx) => {
                const isSelected = selectedCodes.includes(parcel.unifiedCode);
                const trust = computeCustomerTrustProfile(
                  parcel.activePhone,
                  parcels,
                  parcel.unifiedCode
                );
                const isWholesale =
                  parcel.orderType === "WHOLESALE" ||
                  parcel.priorityBadges.includes("GROS") ||
                  parcel.quantity >= 5;
                const primaryBadge = parcel.priorityBadges[0];
                const statusPill = getArabicStatusPill(parcel);
                const settlement = getSettlementLabel(parcel);

                return (
                  <motion.div
                    key={parcel.unifiedCode}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2) }}
                    onClick={() => setLifecycleParcelCode(parcel.unifiedCode)}
                    className={`group relative overflow-hidden rounded-xl backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] px-5 py-4 transition-all duration-200 ease-out hover:-translate-y-[1px] cursor-pointer ${
                      isSelected
                        ? "bg-[#1A1D24]/95 border-[#B51A2B]/65 shadow-[0_8px_28px_-6px_rgba(181,26,43,0.28)]"
                        : "bg-[#121418]/75 border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#B51A2B]/40 hover:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65),0_0_20px_rgba(181,26,43,0.12)]"
                    }`}
                  >
                    {/* Soft Hovered Ambient Radial Glow */}
                    <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-[#B51A2B]/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                    {/* Right-Edge Specular Crimson Accent Indicator */}
                    <span
                      className={`pointer-events-none absolute inset-y-2 right-0 w-1 rounded-l-full bg-gradient-to-b from-[#B51A2B] to-[#690C25] transition-opacity duration-200 ${
                        isSelected
                          ? "opacity-100"
                          : "opacity-35 group-hover:opacity-100"
                      }`}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_2.2fr_2.6fr_1.6fr_1.45fr_1.55fr] items-center gap-3.5">
                      {/* Col 1: Order ID, Brand & Priority Badge */}
                      <div className="flex items-start gap-2.5 min-w-0">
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
                          aria-label={`تحديد ${parcel.unifiedCode}`}
                        />
                        <div className="space-y-1.5 min-w-0">
                          <div
                            dir="ltr"
                            className="text-[14px] font-bold font-mono text-[#F8FAFC] tabular-nums tracking-tight group-hover:text-[#FFA586] transition-colors"
                          >
                            {parcel.unifiedCode}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-gradient-to-l from-[#690C25] to-[#B51A2B]/85 border border-[#B51A2B]/50 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#FFA586] shadow-[0_0_10px_rgba(181,26,43,0.2)]">
                              {parcel.brand}
                            </span>
                            {primaryBadge && (
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-medium ${
                                  primaryBadge === "URGENT"
                                    ? "bg-[#EF4444]/15 border-[#EF4444]/35 text-[#EF4444]"
                                    : primaryBadge === "GROS"
                                    ? "bg-[#FFA586]/15 border-[#FFA586]/40 text-[#FFA586]"
                                    : "bg-white/10 border-white/15 text-slate-200"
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

                      {/* Col 2: Customer Name, Trust Tier, Phone, City & Delivery Time Window */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            dir="auto"
                            className="text-[14px] font-semibold text-[#F8FAFC] truncate leading-relaxed"
                          >
                            {parcel.customerName}
                          </span>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                              trust.tier === "VIP_TRUSTED"
                                ? "bg-[#10B981]/15 border-[#10B981]/35 text-[#10B981]"
                                : trust.tier === "HIGH_RISK"
                                ? "bg-[#EF4444]/15 border-[#EF4444]/35 text-[#EF4444]"
                                : "bg-white/10 border-white/15 text-white/75"
                            }`}
                          >
                            {trust.tier === "VIP_TRUSTED"
                              ? "VIP"
                              : trust.tier === "HIGH_RISK"
                              ? "مخاطر"
                              : "موثوق"}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/70">
                          <span className="font-medium text-slate-200">{parcel.city}</span>
                          <span className="text-white/40">•</span>
                          <span dir="ltr" className="font-mono text-slate-200 tabular-nums">
                            {parcel.activePhone}
                          </span>
                        </div>
                        <div
                          dir="ltr"
                          className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/65 tabular-nums"
                        >
                          <Clock className="h-3 w-3 text-[#FFA586]" />
                          <span>
                            {parcel.preferredDeliveryDate} ({parcel.preferredTimeSlot})
                          </span>
                        </div>
                      </div>

                      {/* Col 3: Product, SKU, Fabric Dimensions (4.50m × 1.50m) & Wholesale/Retail Badge */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          dir="ltr"
                          className="h-11 w-11 rounded-2xl border border-white/15 flex flex-col items-center justify-center font-mono text-[11px] font-bold shrink-0 tabular-nums shadow-inner"
                          style={{
                            backgroundColor: parcel.thumbnailBg,
                            color: parcel.thumbnailAccent,
                          }}
                        >
                          <span>×{parcel.quantity}</span>
                          <span className="text-[9px] font-medium opacity-85">pcs</span>
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <p
                              dir="auto"
                              className="text-[13.5px] font-semibold text-[#F8FAFC] truncate leading-relaxed"
                            >
                              {parcel.productName}
                            </p>
                            {isWholesale ? (
                              <span className="shrink-0 rounded-full bg-[#FFA586]/15 border border-[#FFA586]/45 px-2.5 py-0.5 text-[10px] font-medium text-[#FFA586] shadow-[0_0_12px_rgba(255,165,134,0.18)]">
                                جملة •{" "}
                                <span dir="ltr" className="font-mono font-semibold">
                                  GROS
                                </span>
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full bg-white/[0.06] border border-white/[0.12] px-2.5 py-0.5 text-[10px] font-medium text-white/75">
                                تقسيط
                              </span>
                            )}
                          </div>
                          <p
                            dir="ltr"
                            className="text-[11.5px] font-mono text-white/70 tabular-nums truncate"
                          >
                            <span className="text-slate-200 font-semibold">
                              {parcel.sku}
                            </span>{" "}
                            •{" "}
                            <span className="text-[#FFA586]">
                              {parcel.productDimensions}
                            </span>{" "}
                            •{" "}
                            <span className="text-slate-200 font-medium">
                              {parcel.quantity} pcs
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Col 4: Courier Name, Tracking / BL & Livreur Phone */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5 text-[#FFA586] shrink-0" />
                          <span className="text-[13px] font-semibold font-mono text-[#F8FAFC] truncate">
                            {parcel.carrierName}
                          </span>
                        </div>
                        <div
                          dir="ltr"
                          className="text-[11px] font-mono text-white/65 tabular-nums truncate"
                        >
                          TRK:{" "}
                          <span className="text-slate-200 font-medium">
                            {parcel.blRef ?? parcel.unifiedCode}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-white/70">
                          <span>الموزع: </span>
                          {parcel.livreurPhone ? (
                            <span
                              dir="ltr"
                              className="font-mono font-medium text-slate-200 tabular-nums"
                            >
                              {parcel.livreurPhone}
                            </span>
                          ) : (
                            <span className="font-normal text-white/60">قيد الإسناد</span>
                          )}
                        </div>
                      </div>

                      {/* Col 5: MAD Amount & Settlement Pill */}
                      <div className="text-end space-y-1.5">
                        <div
                          dir="ltr"
                          className="text-[15px] font-bold font-mono text-[#F8FAFC] tabular-nums"
                        >
                          {parcel.codAmountMad.toLocaleString("en-US")}{" "}
                          <span className="text-[11px] font-semibold text-[#FFA586]">
                            MAD
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap ${settlement.cls}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${settlement.dotCls}`} />
                          <span>{settlement.label}</span>
                        </span>
                      </div>

                      {/* Col 6: Neon-Micro Status Pill & Row Actions */}
                      <div
                        className="flex lg:flex-col items-end justify-between lg:justify-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Neon-Micro Status Pill with Live Pulsing Dot */}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${statusPill.cls}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusPill.dotCls} ${
                              statusPill.pulse ? "animate-pulse" : ""
                            }`}
                          />
                          <span>{statusPill.label}</span>
                          {statusPill.daysTag && (
                            <span
                              dir="ltr"
                              className="font-mono font-semibold tabular-nums opacity-95"
                            >
                              • {statusPill.daysTag}
                            </span>
                          )}
                        </span>

                        {/* Action Buttons */}
                        <div className="inline-flex items-center gap-1.5 relative">
                          <button
                            type="button"
                            title="عرض دورة الحياة 360°"
                            onClick={() => setLifecycleParcelCode(parcel.unifiedCode)}
                            className="h-7 w-7 rounded-xl bg-[#0B0B0C]/85 border border-white/[0.08] hover:border-[#FFA586]/60 hover:bg-[#FFA586]/10 flex items-center justify-center text-white/70 hover:text-[#FFA586] transition-all duration-200 ease-out cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            title="تنبيه مزدوج 🚨🚨 للموزع والزبون"
                            onClick={() => handleTriggerDualOrLivre(parcel, "DUAL_ALERT")}
                            className="h-7 w-7 rounded-xl bg-[#0B0B0C]/85 border border-white/[0.08] hover:border-[#F59E0B]/60 hover:bg-[#F59E0B]/10 flex items-center justify-center text-white/70 hover:text-[#F59E0B] transition-all duration-200 ease-out cursor-pointer"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                          </button>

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
                            className="h-7 w-7 rounded-xl bg-[#0B0B0C]/85 border border-white/[0.08] hover:border-white/30 hover:bg-white/[0.06] flex items-center justify-center text-white/70 hover:text-white transition-all duration-200 ease-out cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {openRowMenuCode === parcel.unifiedCode && (
                            <div className="absolute left-0 top-9 w-56 rounded-2xl bg-[#1A1D24]/95 backdrop-blur-xl border border-white/[0.12] shadow-2xl p-1.5 z-40 text-start text-xs space-y-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenRowMenuCode(null);
                                  setLifecycleParcelCode(parcel.unifiedCode);
                                }}
                                className="w-full text-start px-3 py-2 rounded-xl hover:bg-white/[0.06] text-white font-medium cursor-pointer"
                              >
                                عرض دورة الحياة 360°
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenRowMenuCode(null);
                                  handleTriggerDualOrLivre(parcel, "DUAL_ALERT");
                                }}
                                className="w-full text-start px-3 py-2 rounded-xl hover:bg-white/[0.06] text-[#F59E0B] font-medium cursor-pointer"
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
                                  className="w-full text-start px-3 py-2 rounded-xl hover:bg-white/[0.06] text-[#10B981] font-medium cursor-pointer"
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
                                  className="w-full text-start px-3 py-2 rounded-xl hover:bg-white/[0.06] text-[#EF4444] font-medium cursor-pointer"
                                >
                                  فحص بصري للمرتجع (QR)
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ==================================================================== */
        /* VIEW 2: KANBAN PIPELINE VIEW (كانبان)                                */
        /* ==================================================================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "في الانتظار", items: enAttenteParcels, accent: "#F59E0B" },
            { title: "في الغايب", items: fiAlGhayebParcels, accent: "#FFA586" },
            { title: "المُسلّمة والفوترة", items: livreFacturationParcels, accent: "#10B981" },
            { title: "المرتجعات وفحص QR", items: retoursQrParcels, accent: "#EF4444" },
          ].map((col) => (
            <div
              key={col.title}
              className="rounded-2xl bg-[#121418]/75 backdrop-blur-md border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] p-4 space-y-3"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.06]">
                <span className="text-xs font-semibold text-white">{col.title}</span>
                <span
                  dir="ltr"
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold tabular-nums"
                  style={{ backgroundColor: `${col.accent}22`, color: col.accent }}
                >
                  {col.items.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {col.items.map((p) => {
                  const isWholesale =
                    p.orderType === "WHOLESALE" ||
                    p.priorityBadges.includes("GROS") ||
                    p.quantity >= 5;
                  return (
                    <button
                      key={p.unifiedCode}
                      type="button"
                      onClick={() => setLifecycleParcelCode(p.unifiedCode)}
                      className="group relative overflow-hidden w-full text-start rounded-xl bg-[#0B0B0C]/85 border border-white/[0.07] hover:bg-[#1A1D24]/90 hover:border-[#B51A2B]/50 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-6px_rgba(181,26,43,0.2)] p-3.5 space-y-1.5 transition-all duration-200 ease-out cursor-pointer"
                    >
                      <span className="absolute inset-y-1.5 right-0 w-1 rounded-l-full bg-gradient-to-b from-[#B51A2B] to-[#690C25] opacity-40 group-hover:opacity-100 transition-opacity" />
                      <div className="flex items-center justify-between">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-bold text-white tabular-nums group-hover:text-[#FFA586] transition-colors"
                        >
                          {p.unifiedCode}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isWholesale && (
                            <span className="rounded-full bg-[#FFA586]/15 border border-[#FFA586]/40 px-2 py-0.5 text-[9px] font-medium text-[#FFA586]">
                              جملة
                            </span>
                          )}
                          <span className="rounded-full bg-gradient-to-l from-[#690C25] to-[#B51A2B]/80 border border-[#B51A2B]/40 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#FFA586]">
                            {p.brand}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                        {p.customerName}
                      </p>
                      <p
                        dir="ltr"
                        className="text-[10.5px] font-mono text-white/70 tabular-nums truncate"
                      >
                        {p.sku} • {p.productDimensions} • {p.quantity} pcs
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-white/70 pt-0.5">
                        <span>
                          {p.city} •{" "}
                          <span className="font-mono">{p.carrierName}</span>
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-[#10B981] tabular-nums"
                        >
                          {p.codAmountMad.toLocaleString("en-US")} MAD
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================================================================== */}
      {/* FLOATING BOTTOM BULK ACTION DOCK (1+ SELECTED)                       */}
      {/* ==================================================================== */}
      {selectedCodes.length > 0 && (
        <div className="fixed bottom-5 inset-x-4 z-40 mx-auto max-w-5xl rounded-2xl bg-[#1A1D24]/95 backdrop-blur-xl border border-[#B51A2B]/40 shadow-[0_0_40px_rgba(0,0,0,0.75)] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="rounded-full bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-3 py-1 font-medium text-white">
            <span dir="ltr" className="font-mono font-bold tabular-nums">
              {selectedCodes.length}
            </span>{" "}
            محددة
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBulkSmartDispatch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#FFA586]/40 px-3 py-1.5 font-medium text-[#FFA586] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>توزيع ذكي تلقائي</span>
            </button>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#121418] border border-white/[0.1] p-1">
              <select
                value={bulkCarrierSlug}
                onChange={(e) => setBulkCarrierSlug(e.target.value)}
                className="bg-transparent px-2 py-0.5 font-mono text-white focus:outline-none"
              >
                <option value="ozon-express" className="bg-[#121418]">
                  Ozon Express
                </option>
                <option value="cathedis" className="bg-[#121418]">
                  Cathedis
                </option>
                <option value="aramex" className="bg-[#121418]">
                  Aramex
                </option>
              </select>
              <button
                type="button"
                onClick={handleBulkAssignCarrier}
                className="rounded-lg bg-[#262A34] hover:bg-slate-700 px-2.5 py-1 font-medium text-white cursor-pointer"
              >
                تعيين
              </button>
            </div>

            <button
              type="button"
              onClick={handleBulkBlAndTicket}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-3 py-1.5 font-medium text-white cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>توليد BL + طباعة تيكيت جماعي</span>
            </button>

            <button
              type="button"
              onClick={handleBulkEscalateWidad}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1.5 font-medium text-[#F59E0B] cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>تحويل للمتابعة — Widad</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCodes([])}
              className="text-white/70 hover:text-white px-2 cursor-pointer"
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

      {/* DEDICATED @MEDIA PRINT COMPACT STICKERS SHEET (50x30mm) */}
      <div className="hidden print:flex print:flex-wrap print:gap-3 print:p-2 print:bg-white">
        {(selectedCodes.length > 0
          ? visibleParcels.filter((p) => selectedCodes.includes(p.unifiedCode))
          : visibleParcels
        ).map((p) => (
          <CompactProductSticker
            key={`sticker-${p.unifiedCode}`}
            sku={p.unifiedCode}
            barcodeValue={`C128-${p.sku.replace(/-/g, "")}`}
            qrPayload={JSON.stringify({
              order: p.unifiedCode,
              sku: p.sku,
              brand: p.brand,
              cod: p.codAmountMad,
            })}
            brand={p.brand}
            subtitle={`${p.sku} ×${p.quantity}`}
            priceMad={p.codAmountMad}
            size="md"
          />
        ))}
      </div>
    </div>
  );
}
