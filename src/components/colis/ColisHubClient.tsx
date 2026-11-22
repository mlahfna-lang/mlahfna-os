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
  ShieldCheck,
  Clock,
  RefreshCw,
  CheckCircle2,
  PhoneCall,
  Gift,
  Repeat,
  Flame,
  Layers,
  UserCheck,
  Volume2,
} from "lucide-react";
import { HOLDING_BRAND_NAMES } from "@/features/carriers/types";
import {
  formatExactTimestampUtc,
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

export function ColisHubClient() {
  const [parcels, setParcels] = useState<ColisParcelRecord[]>(INITIAL_COLIS_PARCELS);
  const [hydrated, setHydrated] = useState(false);

  // Top Live QR Scan Station state
  const [scanMode, setScanMode] = useState<"RAMASSAGE" | "RETURN_INSPECTION">("RAMASSAGE");
  const [qrInput, setQrInput] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    tone: "emerald" | "red";
    text: string;
  } | null>(null);

  // Sub-Branch & Smart Filters
  const [subBranch, setSubBranch] = useState<ColisSubBranch>("ALL");
  const [custodyAging, setCustodyAging] = useState<CustodyAgingBucket>("ALL");
  const [livreSplit, setLivreSplit] = useState<"ALL" | "ATTENTE_VIREMENT" | "FACTURE_VIRE">("ALL");
  const [retourSplit, setRetourSplit] = useState<"ALL" | "RETOUR_EN_ROUTE" | "STOCK_REINTEGRE" | "RETOURS_BLOQUES">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [carrierFilter, setCarrierFilter] = useState("ALL");
  const [orderTypeFilter, setOrderTypeFilter] = useState("ALL");
  const [badgeFilter, setBadgeFilter] = useState<ColisPriorityBadge | "ALL">("ALL");

  // Selection & Modals
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [bulkCarrierSlug, setBulkCarrierSlug] = useState("ozon-express");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [virementModalOpen, setVirementModalOpen] = useState(false);
  const [inspectingParcelCode, setInspectingParcelCode] = useState<string | null>(null);
  const [lifecycleParcelCode, setLifecycleParcelCode] = useState<string | null>(null);
  const [secondsToPoll, setSecondsToPoll] = useState(300);
  const [actionToast, setActionToast] = useState<string | null>(null);

  // SSR-safe localStorage hydration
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
      // Fallback to INITIAL_COLIS_PARCELS
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parcels));
    } catch {
      // Ignore storage quota errors
    }
  }, [parcels, hydrated]);

  // 5-Minute Polling Countdown
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsToPoll((prev) => (prev <= 1 ? 300 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(null), 4500);
  };

  // Sub-Branch Collections & Live COD Totals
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

  const sumCod = (list: ColisParcelRecord[]) =>
    list.reduce((acc, p) => acc + p.codAmountMad, 0);

  // Filtered table dataset
  const visibleParcels = useMemo(() => {
    let base: ColisParcelRecord[] = parcels;
    if (subBranch === "EN_ATTENTE") base = enAttenteParcels;
    else if (subBranch === "FI_AL_GHAYEB") {
      base = fiAlGhayebParcels.filter(
        (p) => custodyAging === "ALL" || getCustodyAgingBucket(p.custodyDays) === custodyAging
      );
    } else if (subBranch === "LIVRE_FACTURATION") {
      base = livreFacturationParcels.filter((p) => {
        if (livreSplit === "ATTENTE_VIREMENT") return p.status === "LIVRE_ATTENTE_VIREMENT";
        if (livreSplit === "FACTURE_VIRE") return p.status === "FACTURE_VIRE";
        return true;
      });
    } else if (subBranch === "RETOURS_QR") {
      base = retoursQrParcels.filter((p) => {
        if (retourSplit === "ALL") return true;
        return p.status === retourSplit;
      });
    }

    const q = searchQuery.trim().toLowerCase();
    return base.filter((p) => {
      if (brandFilter !== "ALL" && p.brand !== brandFilter) return false;
      if (carrierFilter !== "ALL" && p.carrierSlug !== carrierFilter) return false;
      if (orderTypeFilter !== "ALL" && p.orderType !== orderTypeFilter) return false;
      if (badgeFilter !== "ALL" && !p.priorityBadges.includes(badgeFilter)) return false;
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
    livreSplit,
    retourSplit,
    searchQuery,
    brandFilter,
    carrierFilter,
    orderTypeFilter,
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
    showToast(
      `تم إنشاء الطلبية ${created.unifiedCode} بنجاح (في الانتظار — جاهزة لمسح QR Ramassage).`
    );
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
    showToast(`✅ تم التحقق البصري لـ ${unifiedCode} ➔ Stock Réintégré وإغلاقها من "في الغايب".`);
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
    showToast(`⚠️ تم تصنيف ${unifiedCode} كـ Retours Bloqués / Écart وتبقى تحت المراقبة.`);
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
    showToast(`✅ تمت مطابقة ${unifiedCode} مع إثبات CIH BANK PDF (Facturé & Viré) وإغلاقها من "في الغايب".`);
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
    showToast(
      `✅ تم إنشاء نسخة ${kind === "EXCHANGE" ? "استبدال" : "إعادة شحن"}: ${next.unifiedCode} (مرتبطة بالأصل ${next.parentUnifiedCode}).`
    );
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
    showToast(
      `✅ تم اعتماد الفيرمون ${preview.virementId} (${preview.bankName}) وترحيل ${matchedRows.length} طلبية إلى Facturé & Viré.`
    );
  };

  const handleManualResendLivre = (unifiedCode: string) => {
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? {
              ...p,
              manualResendCount: p.manualResendCount + 1,
              lastSyncAtIso: nowIso,
            }
          : p
      )
    );
    showToast(`تمت إعادة إرسال رسالة التسليم (Livré) للطلبية ${unifiedCode}.`);
  };

  const handleInlineScheduleEdit = (
    unifiedCode: string,
    field: "preferredDeliveryDate" | "preferredTimeSlot",
    value: string
  ) => {
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode ? { ...p, [field]: value } : p
      )
    );
  };

  // Bulk Actions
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
    showToast(`تم إسناد ${selectedCodes.length} طلبيات إلى ${cName}.`);
  };

  const handleBulkGenerateBl = () => {
    if (selectedCodes.length === 0) return;
    const selected = parcels.filter((p) => selectedCodes.includes(p.unifiedCode));
    const alreadyBl = selected.filter((p) => Boolean(p.blRef));
    if (alreadyBl.length > 0) {
      playScanTone("ERROR");
      showToast(
        `قفل منع تكرار الـ BL: الطلبيات (${alreadyBl.map((x) => x.unifiedCode).join(", ")}) لديها BL مسبقاً.`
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
              ramassageScannedAtIso: p.ramassageScannedAtIso ?? nowIso,
              status: p.status === "EN_ATTENTE" ? "EN_TRANSIT" : p.status,
              lastSyncAtIso: nowIso,
            }
          : p
      )
    );
    playScanTone("SUCCESS");
    showToast(`✅ تم إنشاء ${blRef} لـ ${selectedCodes.length} طلبيات (COD: ${sumCod(selected).toLocaleString("en-US")} MAD).`);
  };

  const handleBulkPrintTickets = () => {
    if (selectedCodes.length === 0) return;
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        selectedCodes.includes(p.unifiedCode)
          ? { ...p, ticketPrintedAtIso: nowIso }
          : p
      )
    );
    showToast(`تم تجهيز وطباعة تيكيت الشحن (بنفس منطق BL) لـ ${selectedCodes.length} طلبيات.`);
    if (typeof window !== "undefined") window.print();
  };

  const handleBulkEscalateWidad = () => {
    if (selectedCodes.length === 0) return;
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        selectedCodes.includes(p.unifiedCode)
          ? {
              ...p,
              followUpAssignedTo: "Widad Belaaissoui",
              followUpNote: `تصعيد جماعي للمتابعة السريعة (${formatExactTimestampUtc(nowIso)})`,
              lastSyncAtIso: nowIso,
            }
          : p
      )
    );
    showToast(`تم تصعيد ${selectedCodes.length} طلبيات إلى قائمة متابعة Widad Belaaissoui.`);
  };

  const handleTriggerDualAlertOrLivre = (
    parcel: ColisParcelRecord,
    action: "DUAL_ALERT" | "MARK_LIVRE"
  ) => {
    const nowIso = new Date().toISOString();
    if (action === "DUAL_ALERT") {
      const phone = parcel.livreurPhone ?? `0669${Math.floor(100000 + Math.random() * 899999)}`;
      if (parcel.notifiedLivreurPhone === phone) {
        showToast(`قفل notified_livreur_phone مفعّل: تم إخطار ${phone} مسبقاً.`);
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
      showToast(`🚨🚨 تم إرسال تنبيه عاجل للموزع (${phone}) وإرسال رقم الموزع للزبون عبر ${parcel.channel}.`);
      return;
    }

    // MARK_LIVRE
    if (parcel.deliveredNotificationSentAtIso) {
      showToast(`قفل منع التكرار مفعّل: رسالة Livré للطلبية ${parcel.unifiedCode} أُرسلت مسبقاً.`);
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
    showToast(`✅ تم تحديث ${parcel.unifiedCode} إلى Livré وإرسال رسالة الدارجة التلقائية للزبون (بانتظار إثبات التحويل البنكي).`);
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
    <div className="min-h-screen w-full bg-[#121418] text-white space-y-5 pb-24">
      {/* TOP BAR */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#690C25] to-[#B51A2B] border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586] shadow-lg shadow-[#B51A2B]/25">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black text-white">
                COLIS — القلب النابض للمنظومة
              </h1>
              <span className="rounded-full bg-[#690C25]/50 border border-[#B51A2B]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#FFA586]">
                كود موحد MLH-2026-XXXX
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              إدارة الطلبيات والطرود عبر البراندات الـ 7 • محطة QR • عهدة في الغايب • التحقق البصري للمرتجعات • تتبع 360° من الحاوية إلى البنك
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs font-mono text-emerald-400">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>5m Sync:</span>
            <span dir="ltr" className="tabular-nums font-bold">
              {String(Math.floor(secondsToPoll / 60)).padStart(2, "0")}:
              {String(secondsToPoll % 60).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setVirementModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-emerald-500/40 hover:border-[#10B981] px-3.5 py-2 text-xs font-bold text-[#10B981] cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>معاينة واعتماد فيرمون PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B51A2B]/25 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>+ طلبية جديدة (6 حقول)</span>
          </button>
        </div>
      </div>

      {/* LIVE QR SCAN STATION (محطة المسح السريع بالـ QR) */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#B51A2B]/20 border border-[#B51A2B]/40 flex items-center justify-center text-[#FFA586]">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>محطة المسح السريع بالـ QR (Live QR Scan Station)</span>
                <Volume2 className="h-3.5 w-3.5 text-[#10B981]" />
              </h2>
              <p className="text-[11px] text-slate-400">
                امسح الكود الموحد <span dir="ltr" className="font-mono text-slate-200">MLH-2026-XXXX</span> لتسليم الموزع (Ramassage) أو التحقق البصري للمرتجعات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] p-1">
            <button
              type="button"
              onClick={() => setScanMode("RAMASSAGE")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                scanMode === "RAMASSAGE"
                  ? "bg-[#10B981] text-black"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              مسح تسليم للموزع (Ramassage)
            </button>
            <button
              type="button"
              onClick={() => setScanMode("RETURN_INSPECTION")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                scanMode === "RETURN_INSPECTION"
                  ? "bg-[#EF4444] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              مسح تحقق بصري للمرتجع (Retour QR)
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleQrScanSubmit();
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <div className="relative flex-1">
            <QrCode className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#FFA586]" />
            <input
              type="text"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder={
                scanMode === "RAMASSAGE"
                  ? "امسح أو أدخل الكود الموحد مثل MLH-2026-4101 للدخول إلى في الغايب..."
                  : "امسح كود المرتجع مثل MLH-2026-4106 لفتح التحقق البصري بالصورة..."
              }
              dir="ltr"
              className="w-full rounded-xl bg-[#121418] border border-[#262A34] pr-10 pl-3 py-2.5 font-mono text-xs text-white focus:border-[#B51A2B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-5 py-2.5 text-xs font-bold text-white cursor-pointer shrink-0"
          >
            تنفيذ المسح الفوري
          </button>
          <button
            type="button"
            onClick={() =>
              handleQrScanSubmit(
                scanMode === "RAMASSAGE" ? "MLH-2026-4101" : "MLH-2026-4106"
              )
            }
            className="rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#FFA586] px-3.5 py-2.5 text-[11px] font-mono text-[#FFA586] cursor-pointer shrink-0"
          >
            تجربة ({scanMode === "RAMASSAGE" ? "MLH-2026-4101" : "MLH-2026-4106"})
          </button>
        </form>

        {scanFeedback && (
          <div
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
              scanFeedback.tone === "emerald"
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
            }`}
          >
            {scanFeedback.text}
          </div>
        )}
      </div>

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

      {/* 5 OPERATIONAL SUB-BRANCH TABS WITH COUNTERS & COD TOTALS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {(
          [
            {
              id: "ALL",
              title: "الكل (All Colis)",
              count: parcels.length,
              cod: sumCod(parcels),
              accent: "#FFA586",
            },
            {
              id: "EN_ATTENTE",
              title: "في الانتظار (À Préparer)",
              count: enAttenteParcels.length,
              cod: sumCod(enAttenteParcels),
              accent: "#F59E0B",
            },
            {
              id: "FI_AL_GHAYEB",
              title: "في الغايب (Garde Transporteur)",
              count: fiAlGhayebParcels.length,
              cod: sumCod(fiAlGhayebParcels),
              accent: "#EF4444",
            },
            {
              id: "LIVRE_FACTURATION",
              title: "المُسلّمة والفوترة",
              count: livreFacturationParcels.length,
              cod: sumCod(livreFacturationParcels),
              accent: "#10B981",
            },
            {
              id: "RETOURS_QR",
              title: "المرتجعات والتحقق البصري",
              count: retoursQrParcels.length,
              cod: sumCod(retoursQrParcels),
              accent: "#B51A2B",
            },
          ] as const
        ).map((tab) => {
          const active = subBranch === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubBranch(tab.id)}
              className={`rounded-2xl border p-3.5 text-start transition-all cursor-pointer ${
                active
                  ? "bg-[#690C25]/30 border-[#B51A2B] shadow-lg shadow-[#B51A2B]/20"
                  : "bg-[#1A1D24] border-[#262A34] hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{tab.title}</span>
                <span
                  dir="ltr"
                  className="rounded-full px-2 py-0.5 text-[11px] font-mono font-black tabular-nums"
                  style={{
                    backgroundColor: `${tab.accent}22`,
                    color: tab.accent,
                  }}
                >
                  {tab.count}
                </span>
              </div>
              <p dir="ltr" className="text-sm font-black font-mono text-slate-200 tabular-nums mt-2">
                {tab.cod.toLocaleString("en-US")}{" "}
                <span className="text-[10px] text-slate-400">MAD</span>
              </p>
            </button>
          );
        })}
      </div>

      {/* CONTEXTUAL SUB-FILTERS FOR "في الغايب" / "المُسلّمة والفوترة" / "المرتجعات" */}
      {subBranch === "FI_AL_GHAYEB" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#FFA586]">عمر العهدة في الغايب (Custody Aging):</span>
            {(
              [
                { id: "ALL", label: `الكل (${fiAlGhayebParcels.length})` },
                {
                  id: "0_3_DAYS",
                  label: `0–3 أيام — عادي (${
                    fiAlGhayebParcels.filter((p) => getCustodyAgingBucket(p.custodyDays) === "0_3_DAYS").length
                  })`,
                },
                {
                  id: "4_7_DAYS",
                  label: `4–7 أيام — متابعة Widad (${
                    fiAlGhayebParcels.filter((p) => getCustodyAgingBucket(p.custodyDays) === "4_7_DAYS").length
                  })`,
                },
                {
                  id: "OVER_7_DAYS",
                  label: `+7 أيام — متأخر / مطالبة (${
                    fiAlGhayebParcels.filter((p) => getCustodyAgingBucket(p.custodyDays) === "OVER_7_DAYS").length
                  })`,
                },
              ] as const
            ).map((bucket) => (
              <button
                key={bucket.id}
                type="button"
                onClick={() => setCustodyAging(bucket.id)}
                className={`rounded-full border px-3 py-1 font-bold cursor-pointer ${
                  custodyAging === bucket.id
                    ? "bg-[#B51A2B] border-[#B51A2B] text-white"
                    : "bg-[#121418] border-[#262A34] text-slate-300"
                }`}
              >
                {bucket.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-400">
            قاعدة العهدة: لا تغادر &ldquo;في الغايب&rdquo; إلا بإثبات Virement PDF أو مسح بصري QR للمرتجع
          </span>
        </div>
      )}

      {subBranch === "LIVRE_FACTURATION" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-3.5 flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: "ALL", label: "الكل" },
            { id: "ATTENTE_VIREMENT", label: "Livré - En Attente de Virement (بانتظار إثبات بنكي)" },
            { id: "FACTURE_VIRE", label: "Facturé & Viré (Confirmé Banque — CIH BANK)" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setLivreSplit(item.id as "ALL" | "ATTENTE_VIREMENT" | "FACTURE_VIRE")
              }
              className={`rounded-full border px-3 py-1 font-bold cursor-pointer ${
                livreSplit === item.id
                  ? "bg-[#10B981] border-[#10B981] text-black"
                  : "bg-[#121418] border-[#262A34] text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {subBranch === "RETOURS_QR" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-3.5 flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: "ALL", label: "جميع المرتجعات" },
            { id: "RETOUR_EN_ROUTE", label: "Retour en Route (في الغايب حتى المسح)" },
            { id: "STOCK_REINTEGRE", label: "Stock Réintégré (مفحوص بالصورة)" },
            { id: "RETOURS_BLOQUES", label: "Retours Bloqués / Écart" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setRetourSplit(
                  item.id as "ALL" | "RETOUR_EN_ROUTE" | "STOCK_REINTEGRE" | "RETOURS_BLOQUES"
                )
              }
              className={`rounded-full border px-3 py-1 font-bold cursor-pointer ${
                retourSplit === item.id
                  ? "bg-[#EF4444] border-[#EF4444] text-white"
                  : "bg-[#121418] border-[#262A34] text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* SMART SEARCH & FILTERS BAR */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 flex flex-wrap items-center gap-2.5 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث فوري: الكود الموحد MLH-2026-XXXX، اسم الزبون، الهاتف، SKU..."
            className="w-full rounded-xl bg-[#121418] border border-[#262A34] pr-9 pl-3 py-2 text-white focus:border-[#B51A2B] focus:outline-none"
          />
        </div>

        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
        >
          <option value="ALL">كل البراندات (7)</option>
          {HOLDING_BRAND_NAMES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={carrierFilter}
          onChange={(e) => setCarrierFilter(e.target.value)}
          className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
        >
          <option value="ALL">كل شركات التوصيل</option>
          <option value="ozon-express">Ozon Express</option>
          <option value="cathedis">Cathedis</option>
          <option value="aramex">Aramex</option>
        </select>

        <select
          value={orderTypeFilter}
          onChange={(e) => setOrderTypeFilter(e.target.value)}
          className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
        >
          <option value="ALL">تجزئة + جملة</option>
          <option value="RETAIL">تجزئة (Retail)</option>
          <option value="WHOLESALE">جملة (GROS)</option>
        </select>

        <select
          value={badgeFilter}
          onChange={(e) => setBadgeFilter(e.target.value as ColisPriorityBadge | "ALL")}
          className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
        >
          <option value="ALL">كل الشارات</option>
          <option value="GROS">GROS (جملة)</option>
          <option value="URGENT">URGENT 🚨</option>
          <option value="CADEAU_PACKAGING">CADEAU / PACKAGING</option>
          <option value="ECHANGE_PARTIEL">ÉCHANGE / PARTIEL</option>
        </select>
      </div>

      {/* CLEAN TABULAR COLIS TABLE */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="border-b border-[#262A34] bg-[#121418]/70 text-slate-400 font-mono">
                <th className="py-3 px-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={() => {
                      if (allVisibleSelected) {
                        setSelectedCodes((prev) =>
                          prev.filter((c) => !visibleParcels.some((p) => p.unifiedCode === c))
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
                </th>
                <th className="py-3 px-3 text-start">الكود الموحد + البراند</th>
                <th className="py-3 px-3 text-start">الزبون + الثقة + الموعد (Inline)</th>
                <th className="py-3 px-3 text-start">المنتج / SKU / الأبعاد</th>
                <th className="py-3 px-3 text-end">COD (MAD)</th>
                <th className="py-3 px-3 text-start">التوصيل + هاتف الموزع</th>
                <th className="py-3 px-3 text-start">العهدة / آخر مزامنة</th>
                <th className="py-3 px-3 text-start">الحالة وإجراءات سريعة</th>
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
                const inGhayeb = isParcelInFiAlGhayeb(parcel);

                return (
                  <tr
                    key={parcel.unifiedCode}
                    onClick={() => setLifecycleParcelCode(parcel.unifiedCode)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() =>
                          setSelectedCodes((prev) =>
                            prev.includes(parcel.unifiedCode)
                              ? prev.filter((c) => c !== parcel.unifiedCode)
                              : [...prev, parcel.unifiedCode]
                          )
                        }
                        className="accent-[#B51A2B] cursor-pointer"
                      />
                    </td>

                    {/* Unified Code + Brand + Priority Badges */}
                    <td className="py-3 px-3 space-y-1">
                      <div dir="ltr" className="font-mono font-black text-white">
                        {parcel.unifiedCode}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="rounded bg-[#690C25]/60 border border-[#B51A2B]/50 px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#FFA586]">
                          {parcel.brand}
                        </span>
                        {parcel.priorityBadges.map((b) => (
                          <span
                            key={b}
                            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                              b === "URGENT"
                                ? "bg-[#EF4444]/20 text-[#EF4444]"
                                : b === "GROS"
                                ? "bg-amber-500/20 text-amber-300"
                                : b === "CADEAU_PACKAGING"
                                ? "bg-pink-500/20 text-pink-300"
                                : "bg-sky-500/20 text-sky-300"
                            }`}
                          >
                            {b === "URGENT" && <Flame className="h-2.5 w-2.5" />}
                            {b === "CADEAU_PACKAGING" && <Gift className="h-2.5 w-2.5" />}
                            {b === "ECHANGE_PARTIEL" && <Repeat className="h-2.5 w-2.5" />}
                            <span>{b}</span>
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Customer + Trust Radar + Inline Preferred Delivery Date & Slot */}
                    <td className="py-3 px-3 space-y-1" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white">{parcel.customerName}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                            trust.tier === "VIP_TRUSTED"
                              ? "bg-emerald-500/15 text-[#10B981]"
                              : trust.tier === "HIGH_RISK"
                              ? "bg-[#EF4444]/15 text-[#EF4444]"
                              : "bg-white/10 text-slate-300"
                          }`}
                        >
                          {trust.labelAr}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {parcel.activePhone} • {parcel.city} • {parcel.channel}
                      </div>
                      {trust.hasDuplicate24_48h && (
                        <div className="inline-flex items-center gap-1 rounded bg-[#EF4444]/15 border border-[#EF4444]/35 px-1.5 py-0.5 text-[10px] font-bold text-[#EF4444]">
                          <AlertTriangle className="h-3 w-3" />
                          <span>تنبيه تكرار 24–48h ({trust.duplicateCodes.join(", ")})</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <input
                          type="date"
                          value={parcel.preferredDeliveryDate}
                          onChange={(e) =>
                            handleInlineScheduleEdit(
                              parcel.unifiedCode,
                              "preferredDeliveryDate",
                              e.target.value
                            )
                          }
                          dir="ltr"
                          className="rounded bg-[#121418] border border-[#262A34] px-1.5 py-0.5 text-[10px] font-mono text-slate-200"
                        />
                        <select
                          value={parcel.preferredTimeSlot}
                          onChange={(e) =>
                            handleInlineScheduleEdit(
                              parcel.unifiedCode,
                              "preferredTimeSlot",
                              e.target.value
                            )
                          }
                          className="rounded bg-[#121418] border border-[#262A34] px-1.5 py-0.5 text-[10px] font-mono text-slate-200"
                        >
                          <option value="09:00 - 12:00">09:00 - 12:00</option>
                          <option value="10:00 - 13:00">10:00 - 13:00</option>
                          <option value="14:00 - 17:00">14:00 - 17:00</option>
                          <option value="16:00 - 19:00">16:00 - 19:00</option>
                        </select>
                      </div>
                    </td>

                    {/* Product Thumbnail + SKU + Dimensions */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-9 w-9 rounded-lg border border-white/15 flex items-center justify-center font-mono text-[9px] font-black shrink-0"
                          style={{
                            backgroundColor: parcel.thumbnailBg,
                            color: parcel.thumbnailAccent,
                          }}
                        >
                          ×{parcel.quantity}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate max-w-[160px]">
                            {parcel.productName}
                          </p>
                          <p dir="ltr" className="text-[10px] font-mono text-slate-400">
                            {parcel.sku} • {parcel.productDimensions}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* COD Amount */}
                    <td dir="ltr" className="py-3 px-3 text-end font-mono font-black text-white tabular-nums">
                      {parcel.codAmountMad.toLocaleString("en-US")} MAD
                    </td>

                    {/* Carrier + Livreur Phone */}
                    <td className="py-3 px-3 space-y-1" onClick={(e) => e.stopPropagation()}>
                      <div className="font-bold text-slate-200">{parcel.carrierName}</div>
                      {parcel.blRef && (
                        <div dir="ltr" className="text-[10px] font-mono text-[#FFA586]">
                          {parcel.blRef}
                        </div>
                      )}
                      {parcel.livreurPhone ? (
                        <span dir="ltr" className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-mono text-amber-300">
                          <PhoneCall className="h-2.5 w-2.5" />
                          <span>{parcel.livreurPhone}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleTriggerDualAlertOrLivre(parcel, "DUAL_ALERT")}
                          className="rounded bg-[#121418] border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 cursor-pointer"
                        >
                          🚨🚨 تنبيه الموزع + الزبون
                        </button>
                      )}
                    </td>

                    {/* Custody Age / Last Sync */}
                    <td className="py-3 px-3 space-y-1">
                      {inGhayeb ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                            parcel.custodyDays > 7
                              ? "bg-[#EF4444]/20 text-[#EF4444]"
                              : parcel.custodyDays >= 4
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-emerald-500/15 text-[#10B981]"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          <span>في الغايب: {parcel.custodyDays} أيام</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">
                          {parcel.status === "EN_ATTENTE" ? "بالمستودع" : "مغلقة ✓"}
                        </span>
                      )}
                      <div dir="ltr" className="text-[10px] font-mono text-slate-500 tabular-nums">
                        {formatExactTimestampUtc(parcel.lastSyncAtIso)}
                      </div>
                    </td>

                    {/* Status Pill & Quick Actions */}
                    <td className="py-3 px-3 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          parcel.status === "FACTURE_VIRE" ||
                          parcel.status === "STOCK_REINTEGRE"
                            ? "bg-emerald-500/15 text-[#10B981] border-emerald-500/35"
                            : parcel.status === "RETOURS_BLOQUES" ||
                              parcel.status === "RETOUR_EN_ROUTE"
                            ? "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/35"
                        }`}
                      >
                        {parcel.status}
                      </span>

                      <div className="flex flex-wrap gap-1">
                        {parcel.status === "EN_TRANSIT" && (
                          <button
                            type="button"
                            onClick={() => handleTriggerDualAlertOrLivre(parcel, "MARK_LIVRE")}
                            className="rounded bg-[#121418] border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-[#10B981] cursor-pointer"
                          >
                            Livré ✓
                          </button>
                        )}
                        {parcel.status === "RETOUR_EN_ROUTE" && (
                          <button
                            type="button"
                            onClick={() => setInspectingParcelCode(parcel.unifiedCode)}
                            className="rounded bg-[#EF4444]/20 border border-[#EF4444]/40 px-2 py-0.5 text-[10px] font-bold text-[#EF4444] cursor-pointer"
                          >
                            فحص بصري QR
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setLifecycleParcelCode(parcel.unifiedCode)}
                          className="rounded bg-[#121418] border border-[#262A34] hover:border-[#FFA586] px-2 py-0.5 text-[10px] font-bold text-slate-200 cursor-pointer"
                        >
                          360°
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FLOATING BULK ACTION DOCK (APPEARS ON 1+ SELECTED ORDERS) */}
      {selectedCodes.length > 0 && (
        <div className="fixed bottom-5 inset-x-4 z-40 mx-auto max-w-5xl rounded-2xl bg-[#1A1D24]/95 backdrop-blur-xl border border-[#B51A2B]/60 p-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#B51A2B] px-3 py-1 font-mono font-black text-white tabular-nums">
              {selectedCodes.length} محددة
            </span>
            <span className="text-slate-300 font-semibold">
              توصية ذكية: {recommendCarrierForCity(
                parcels.find((p) => p.unifiedCode === selectedCodes[0])?.city ?? "Casablanca"
              ).carrierName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bulkCarrierSlug}
              onChange={(e) => setBulkCarrierSlug(e.target.value)}
              className="rounded-xl bg-[#121418] border border-[#262A34] px-2.5 py-1.5 text-white"
            >
              <option value="ozon-express">Ozon Express</option>
              <option value="cathedis">Cathedis</option>
              <option value="aramex">Aramex</option>
            </select>
            <button
              type="button"
              onClick={handleBulkAssignCarrier}
              className="inline-flex items-center gap-1 rounded-xl bg-[#121418] border border-[#262A34] hover:border-white/30 px-3 py-1.5 font-bold text-white cursor-pointer"
            >
              <Truck className="h-3.5 w-3.5 text-[#FFA586]" />
              <span>إسناد شركة التوصيل</span>
            </button>
            <button
              type="button"
              onClick={handleBulkGenerateBl}
              className="inline-flex items-center gap-1 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-3 py-1.5 font-bold text-white cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>إنشاء BL للمحدد</span>
            </button>
            <button
              type="button"
              onClick={handleBulkPrintTickets}
              className="inline-flex items-center gap-1 rounded-xl bg-[#121418] border border-[#FFA586]/50 px-3 py-1.5 font-bold text-[#FFA586] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>طباعة تيكيت</span>
            </button>
            <button
              type="button"
              onClick={handleBulkEscalateWidad}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-1.5 font-bold text-amber-300 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>تصعيد Widad</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCodes([])}
              className="text-slate-400 hover:text-white px-2 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* CENTERED MODALS */}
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
